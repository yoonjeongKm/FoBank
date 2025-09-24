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
import com.fobank.backend.domain.user.dto.*;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.entity.UserHistory;
import com.fobank.backend.domain.user.repository.UserHistoryRepository;
import com.fobank.backend.domain.user.repository.UserRepository;
import com.fobank.backend.domain.useraccount.entity.UserAccount;
import com.fobank.backend.domain.useraccount.repository.UserAccountRepository;
import com.fobank.backend.domain.usercard.entity.UserCard;
import com.fobank.backend.domain.usercard.repository.CardRepository;
import jakarta.transaction.Transactional;
import jakarta.validation.Valid;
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

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;
import java.util.stream.Stream;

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
    private final UserAccountRepository userAccountRepository;
    private final CardRepository cardRepository;
    private final UserHistoryRepository userHistoryRepository;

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
                request.getArcSerialNo(),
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
            String token = jwtUtil.resolveToken(authorization); // 토큰 반환

            // 블랙리스트 검증 추가
            String jti = jwtUtil.getJti(token);
            if (redisService.isBlacklisted(jti)) {
                throw new CustomException(ErrorCode.INVALID_TOKEN);
            }

            Long userId = jwtUtil.getUserIdFromToken(token); // 유저 아이디

            // 유저 id로 유저 조회, 없으면 에러 반환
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

    /**
     * 로그아웃 처리
     * - AccessToken을 블랙리스트에 등록하여 남은 만료 시간 동안 무효화
     * - Redis에 저장된 RefreshToken을 삭제하여 재발급 방지
     *
     * @param accessToken 현재 사용 중인 AccessToken
     * @param userId      로그아웃할 사용자 ID
     */
    public void logout(String accessToken, Long userId) {
        // 1. AccessToken에서 jti(토큰 고유 식별자) 추출
        //    - jti는 JWT의 고유 ID 값으로, 특정 토큰을 식별하는 데 사용됨
        String jti = jwtUtil.getJti(accessToken);

        // 2. AccessToken의 남은 만료 시간(ms) 계산
        //    - 블랙리스트에 등록할 때 TTL(Time To Live)로 사용됨
        long remaining = jwtUtil.getRemainingExpirationTime(accessToken);

        // 3. AccessToken을 블랙리스트에 등록
        //    - Redis에 "blacklist:{jti}" 형태로 저장
        //    - 남은 만료 시간만큼만 유지 → 만료되면 자동 삭제됨
        redisService.blacklistToken(jti, remaining);
        log.info("[LOGOUT] blacklist 등록: key=blacklist:{}, TTL={}ms", jti, remaining);

        // 4. RefreshToken 삭제
        //    - Redis에 "refresh:{userId}" 형태로 저장된 토큰 제거
        //    - 이후 동일 사용자에 대한 RefreshToken 재사용 불가
        redisService.deleteRefreshToken(userId);

        // 5. 로그 기록
        log.info("[LOGOUT] userId={} 로그아웃 완료 (jti={}, TTL={}ms)", userId, jti, remaining);
    }

    /**
     * 이메일 사용 가능 여부 확인
     * @param email 검사할 이메일
     * @return true → 사용 가능, false → 이미 존재
     */
    public boolean isEmailAvailable(String email) {
        // Repository에서 이메일 존재 여부 조회
        boolean exists = userRepository.existsByEmail(email);
        // 존재하지 않으면 true (사용 가능), 존재하면 false (중복)
        return !exists;
    }

    /**
     * 회원정보 수정 서비스
     * - 요청 DTO에 포함된 값만 업데이트
     * - 기존 값과 동일할 경우 ALREADY_SAME_VALUE 예외 발생
     * - 이메일, 휴대폰 번호는 DB 중복 체크 수행 (본인 제외)
     * - 변경된 항목들은 UserHistory 테이블에 이력으로 저장
     * - 응답 DTO에는 실제로 변경된 항목만 반환
     */
    @Transactional
    public UpdateUserResponseDTO updateUserInfo(Long userId, UpdateUserRequestDTO request) {

        // 1. 사용자 조회 (없으면 USER_NOT_FOUND 예외 발생)
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        // 2. 변경된 필드들을 담을 Map (응답 DTO용)
        Map<String, Object> updatedFields = new HashMap<>();

        // (1) 휴대폰 번호 변경
        String newPhone = normalize(request.getPhoneNo());
        if (newPhone != null) {
            if (userRepository.existsByPhoneNoAndUserIdNot(newPhone, userId)) {
                throw new CustomException(ErrorCode.PHONE_ALREADY_EXISTS);
            }
            String oldPhone = user.getPhoneNo();
            if (Objects.equals(newPhone, oldPhone)) {
                throw new CustomException(ErrorCode.ALREADY_SAME_VALUE);
            }
            user.setPhoneNo(newPhone);
            updatedFields.put("phoneNo", newPhone);
            saveUserHistory(user.getUserId(), "phone_no", oldPhone, newPhone, String.valueOf(user.getRole()));
        }

        // (2) 이름 변경 (First, Middle, Last 개별 확인)
        boolean nameChanged = false;

        String newFirstNm = normalize(request.getFirstNm());
        if (newFirstNm != null) {
            String oldFirstNm = user.getFirstNm();
            if (Objects.equals(newFirstNm, oldFirstNm)) {
                throw new CustomException(ErrorCode.ALREADY_SAME_VALUE);
            }
            user.setFirstNm(newFirstNm);
            updatedFields.put("firstNm", newFirstNm);
            saveUserHistory(user.getUserId(), "first_nm", oldFirstNm, newFirstNm, String.valueOf(user.getRole()));
            nameChanged = true;
        }

        String newMiddleNm = normalize(request.getMiddleNm());
        if (newMiddleNm != null) {
            String oldMiddleNm = user.getMiddleNm();
            if (Objects.equals(newMiddleNm, oldMiddleNm)) {
                throw new CustomException(ErrorCode.ALREADY_SAME_VALUE);
            }
            user.setMiddleNm(newMiddleNm);
            updatedFields.put("middleNm", newMiddleNm);
            saveUserHistory(user.getUserId(), "middle_nm", oldMiddleNm, newMiddleNm, String.valueOf(user.getRole()));
            nameChanged = true;
        }

        String newLastNm = normalize(request.getLastNm());
        if (newLastNm != null) {
            String oldLastNm = user.getLastNm();
            if (Objects.equals(newLastNm, oldLastNm)) {
                throw new CustomException(ErrorCode.ALREADY_SAME_VALUE);
            }
            user.setLastNm(newLastNm);
            updatedFields.put("lastNm", newLastNm);
            saveUserHistory(user.getUserId(), "last_nm", oldLastNm, newLastNm, String.valueOf(user.getRole()));
            nameChanged = true;
        }

        // Full Name 응답용
        if (nameChanged) {
            String newFullName = Stream.of(user.getFirstNm(), user.getMiddleNm(), user.getLastNm())
                    .filter(Objects::nonNull)
                    .collect(Collectors.joining(" "));
            updatedFields.put("fullName", newFullName);
        }

        // (3) 이메일 변경
        String newEmail = normalize(request.getEmail());
        if (newEmail != null) {
            if (userRepository.existsByEmailAndUserIdNot(newEmail, userId)) {
                throw new CustomException(ErrorCode.EMAIL_ALREADY_EXISTS);
            }
            String oldEmail = user.getEmail();
            if (Objects.equals(newEmail, oldEmail)) {
                throw new CustomException(ErrorCode.ALREADY_SAME_VALUE);
            }
            user.setEmail(newEmail);
            updatedFields.put("email", newEmail);
            saveUserHistory(user.getUserId(), "email", oldEmail, newEmail, String.valueOf(user.getRole()));
        }

        // (4) 서비스 언어 변경
        String newLang = normalize(request.getPreferredLang());
        if (newLang != null) {
            String oldLang = user.getPreferredLang();
            if (Objects.equals(newLang, oldLang)) {
                throw new CustomException(ErrorCode.ALREADY_SAME_VALUE);
            }
            user.setPreferredLang(newLang);
            updatedFields.put("preferredLang", newLang);
            saveUserHistory(user.getUserId(), "preferred_lang", oldLang, newLang, String.valueOf(user.getRole()));
        }

        // (5) 대표 계좌 변경
        if (request.getPrimaryAcctId() != null) {
            UserAccount account = userAccountRepository.findById(request.getPrimaryAcctId())
                    .orElseThrow(() -> new CustomException(ErrorCode.ACCOUNT_NOT_FOUND));

            Long oldAccount = user.getPrimaryAcctId();
            if (oldAccount != null && Objects.equals(oldAccount, account.getId())) {
                throw new CustomException(ErrorCode.ALREADY_SAME_VALUE);
            }
            user.setPrimaryAcctId(account.getId());
            updatedFields.put("newPrimaryAccount", Map.of("acctId", account.getId()));
            saveUserHistory(user.getUserId(),
                    "primary_acct_id",
                    oldAccount != null ? oldAccount.toString() : null,
                    account.getId().toString(),
                    String.valueOf(user.getRole()));
        }

        // (6) 대표 카드 변경
        if (request.getPrimaryCardId() != null) {
            UserCard card = cardRepository.findById(request.getPrimaryCardId())
                    .orElseThrow(() -> new CustomException(ErrorCode.CARD_NOT_FOUND));

            Long oldCard = user.getPrimaryCardId();
            if (oldCard != null && Objects.equals(oldCard, card.getId())) {
                throw new CustomException(ErrorCode.ALREADY_SAME_VALUE);
            }
            user.setPrimaryCardId(card.getId());
            updatedFields.put("newPrimaryCard", Map.of("cardId", card.getId()));
            saveUserHistory(user.getUserId(),
                    "primary_card_id",
                    oldCard != null ? oldCard.toString() : null,
                    card.getId().toString(),
                    String.valueOf(user.getRole()));
        }

        // 3. 사용자 정보 최종 저장
        userRepository.save(user);

        // 4. 응답 DTO 반환 (실제 변경된 항목만 포함)
        return UpdateUserResponseDTO.builder()
                .updatedAt(LocalDateTime.now().toString())
                .updatedFields(updatedFields)
                .build();
    }


    /**
     * UserHistory 엔티티를 생성하고 DB에 저장하는 헬퍼 메서드
     *
     * @param userId    변경한 사용자 ID
     * @param fieldNm   변경된 필드명 (DB 컬럼명과 일치)
     * @param oldValue  변경 전 값
     * @param newValue  변경 후 값
     * @param changedBy 변경 주체 (USER / ADMIN)
     */
    private void saveUserHistory(Long userId, String fieldNm,
                                 String oldValue, String newValue,
                                 String changedBy) {
        UserHistory history = UserHistory.builder()
                .userId(userId)
                .fieldNm(fieldNm)
                .oldValue(oldValue)
                .newValue(newValue)
                .changedBy(changedBy)
                .changedAt(LocalDateTime.now())
                .build();

        userHistoryRepository.save(history);
    }

    /**
     * 문자열 "null" 방어 처리 유틸
     * - 실제 null 또는 "null"(문자열) → null 반환
     * - 그 외는 trim() 적용 후 반환
     */
    private String normalize(String value) {
        return (value == null || "null".equalsIgnoreCase(value.trim())) ? null : value.trim();
    }

}

