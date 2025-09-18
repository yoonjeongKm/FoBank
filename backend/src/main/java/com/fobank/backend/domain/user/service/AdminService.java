package com.fobank.backend.domain.user.service;

import com.fobank.backend.common.config.SsafyOpenApiConfig;
import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.common.util.EncryptionUtil;
import com.fobank.backend.domain.auth.service.PhoneAuthService;
import com.fobank.backend.domain.user.dto.AdminSignupRequestDTO;
import com.fobank.backend.domain.user.dto.SsafySignupResponseDTO;
import com.fobank.backend.domain.user.entity.Role;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.repository.AdminRepository;
import com.fobank.backend.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Qualifier;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class AdminService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final PhoneAuthService phoneAuthService;
    private final SsafyOpenApiConfig ssafyOpenApiConfig;
    private final AdminRepository  adminRepository;

    @Qualifier("ssafyWebClient")
    private final WebClient ssafyWebClient;

    @Transactional
    public User createAdmin(AdminSignupRequestDTO request) {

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

        // 4. SSAFY OpenAPI 외부 회원가입 연동 후 응답 값 저장
        SsafySignupResponseDTO ssafySignupResponse = registerExternalUser(request.getEmail());

        log.info("SsafySignupResponseDTO 확인: {}", ssafySignupResponse);

        // Admin 계정 생성
        User admin = User.createAdmin(
                request.getEmail(),
                phoneNo,
                request.getFirstNm(),
                request.getLastNm(),
                pinHash,
                ssafySignupResponse.getUserKey()
        );

        // 9. User 저장
        User saved = adminRepository.save(admin);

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

}
