package com.fobank.backend.domain.user.service;

import com.fobank.backend.common.config.SsafyOpenApiConfig;
import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.redis.RedisService;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.common.util.EncryptionUtil;
import com.fobank.backend.common.util.JwtUtil;
import com.fobank.backend.domain.agreement.entity.Agreement;
import com.fobank.backend.domain.agreement.entity.UserAgreement;
import com.fobank.backend.domain.agreement.repository.AgreementRepository;
import com.fobank.backend.domain.auth.service.PhoneAuthService;
import com.fobank.backend.domain.user.dto.PinAuthResponseDTO;
import com.fobank.backend.domain.user.dto.SignupRequestDTO;
import com.fobank.backend.domain.user.dto.SsafySignupResponseDTO;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.repository.UserRepository;
import jakarta.transaction.Transactional;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
@Slf4j
public class UserService {

    private final UserRepository userRepository;
    private final PhoneAuthService phoneAuthService;
    private final PasswordEncoder passwordEncoder;
    private final AgreementRepository agreementRepository;
    private final EncryptionUtil encryptionUtil;
    private final SsafyOpenApiConfig ssafyOpenApiConfig;
    private final JwtUtil jwtUtil;
    private final RedisService redisService;

    @Qualifier("ssafyWebClient")
    private final WebClient ssafyWebClient;
    
    /**
     * 회원가입*/
    @Transactional
    public User signup(SignupRequestDTO request) {

        // 1. 휴대폰 인증키를 통해 redis에서 핸드폰 인증 세션 조회
        var sessionOpt = phoneAuthService.getPhoneAuth(request.getTempKey());

        // 인증 세션이 없거나 인증 성공 상태가 아닐 때
        if (sessionOpt.isEmpty() || !sessionOpt.get().isVerified()) {
            throw new CustomException(ErrorCode.PHONE_AUTH_FAILED);
        }

        // 2. Redis에서 핸드폰 번호 가져오기
        String phoneNo = sessionOpt.get().getPhoneNo();

        // 3. PIN 코드 해시화 (BCrypt/Argon2 사용)
        String pinHash = passwordEncoder.encode(request.getPinCode());

        // 4. ARC 번호 AES 암호화
        byte[] arcNoEncrypted = encryptionUtil.encrypt(request.getArcNo());

        // 5. SSAFY OpenAPI 외부 회원가입 연동 후 응답 값 저장
        SsafySignupResponseDTO ssafySignupResponse = registerExternalUser(request.getEmail());

        log.info("SsafySignupResponseDTO 확인: {}", ssafySignupResponse);

        // 6. UserAgreement 리스트 변환
        List<UserAgreement> agreements = request.getAgreements().stream()
                .map(dto -> {
                    // (1) 클라이언트가 보낸 agrmId로 Agreement 엔티티 조회
                    Agreement agreement = agreementRepository.findById(dto.getAgrmId())
                            .orElseThrow(() -> new CustomException(ErrorCode.AGREEMENT_NOT_FOUND));

                    // (2) UserAgreement 엔티티 생성
                    return UserAgreement.builder()
                            .agreement(agreement)
                            .isAgreed(dto.isAgreed())
                            .agreedAt(dto.getAgreedAt())
                            .build();
                })
                .collect(Collectors.toList());

        // 7. User 엔티티 생성
        User user = User.createUser(
                request.getEmail(),
                phoneNo,
                request.getFirstNm(),
                request.getMiddleNm(),
                request.getLastNm(),
                request.getNationality(),
                arcNoEncrypted,
                request.getArcGender(),
                request.getArcVisaType(),
                request.getArcIssueDate(),
                request.getArcExpiryDate(),
                request.getArcIssuingAuth(),
                pinHash,
                request.getPreferredLang(),
                ssafySignupResponse.getUserKey(), //유저키
                agreements
        );

        // 8. FK 세팅 (User ↔ UserAgreement 양방향 관계 보완)
        agreements.forEach(ua -> ua.setUser(user));

        // 9. User 저장 (agreements도 cascade로 같이 저장됨)
        User saved = userRepository.save(user);

        // 10. Redis 인증 정보 삭제 (가입 완료 후 더 이상 필요 없음)
        phoneAuthService.deletePhoneAuth(request.getTempKey());

        return saved;
    }

    //외부 회원가입 api
    private SsafySignupResponseDTO registerExternalUser(String email) {
        try {
            Map<String, Object> body = new HashMap<>();
            body.put("apiKey", ssafyOpenApiConfig.getApiKey());
            body.put("userId", email);

            return ssafyWebClient.post()
                    .uri("/member")
                    .bodyValue(body)
                    .retrieve()
                    .bodyToMono(SsafySignupResponseDTO.class)
                    .block();
        } catch (Exception e) {
            log.error("SSAFY OpenAPI 회원가입 연동 실패 - userId: {}", email, e);
            throw new CustomException(ErrorCode.EXTERNAL_API_ERROR);
        }
    }

    /**
     * PIN 검증 처리
     * - JWT 없을 때: tempKey(휴대폰 인증) 기반으로 사용자 조회
     * - JWT 있을 때: JWT 기반으로 사용자 조회
     * - PIN 검증 실패 시: 실패 횟수 증가 및 5회 초과 시 계정 잠금
     * - PIN 검증 성공 시: 실패 횟수 초기화
     */
    public User loginPin(String pinCode, String authorization, String tempKey) {

        User user;

        // 1. JWT 여부 확인
        if (authorization != null && jwtUtil.resolveToken(authorization) != null) {
            // JWT 기반 조회
            String token = jwtUtil.resolveToken(authorization); //토큰 반환
            Long userId = jwtUtil.getUserIdFromToken(token); // 유저 아이디

            //유저 id로 유저 조회, 없으면 에러 반환
            user = userRepository.findById(userId)
                    .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        } else if (tempKey != null) {
            // tempKey 기반 조회
            var sessionOpt = phoneAuthService.getPhoneAuth(tempKey);

            // 인증 세션이 없거나 인증 성공 상태가 아닐 때
            if (sessionOpt.isEmpty() || !sessionOpt.get().isVerified()) {
                throw new CustomException(ErrorCode.PHONE_AUTH_FAILED);
            }

            // Redis에서 핸드폰 번호 가져오기
            String phoneNo = sessionOpt.get().getPhoneNo();
            
            // 핸드폰 번호로 user 조회
            user = userRepository.findByPhoneNo(phoneNo)
                    .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        } else {
            // JWT도 없고 tempKey도 없으면 잘못된 요청
            throw new CustomException(ErrorCode.BAD_REQUEST);
        }

        // 2. 계정 상태 확인
        if (!user.getIsActive()) {
            throw new CustomException(ErrorCode.USER_DISABLED);
        }
        if (user.getIsLocked()) {
            throw new CustomException(ErrorCode.USER_LOCKED);
        }

        // 3. PIN 검증
        if (!passwordEncoder.matches(pinCode, user.getPinHash())) {
            user.increasePinFailCount(); // pin 틀릴때마다 실패 횟수 +1
            userRepository.save(user);   // DB 반영

            if (user.getIsLocked()) {    // 5회 이상이면 계정 잠금
                throw new CustomException(ErrorCode.USER_LOCKED);
            }
            throw new CustomException(ErrorCode.INVALID_PIN);
        }

        // 4. 성공 → 실패 횟수 초기화 후 DB 반영
        user.resetPinFailCount();
        return userRepository.save(user);
    }

}

