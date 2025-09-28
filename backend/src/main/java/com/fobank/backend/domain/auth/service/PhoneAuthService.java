package com.fobank.backend.domain.auth.service;

import com.fobank.backend.common.config.SolapiProperties;
import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.domain.auth.dto.SmsVerifyResponseDTO;
import com.fobank.backend.domain.auth.model.PhoneAuthSession;
import com.fobank.backend.domain.user.repository.UserRepository;
import com.solapi.sdk.message.exception.SolapiEmptyResponseException;
import com.solapi.sdk.message.exception.SolapiMessageNotReceivedException;
import com.solapi.sdk.message.exception.SolapiUnknownException;
import com.solapi.sdk.message.model.Message;
import com.solapi.sdk.message.service.DefaultMessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

import java.security.SecureRandom;
import java.time.Duration;
import java.util.Optional;
import java.util.UUID;

/**
 * - Redis에 핸드폰 인증 정보를 저장/조회/삭제하는 역할
 * - 인증번호 생성/검증은 외부 API에서 수행
 * - 여기서는 외부 API 인증 성공 시 Redis에 상태를 기록
 */
@Service
@RequiredArgsConstructor
public class PhoneAuthService {

    private final UserRepository userRepository;
    private final RedisTemplate<String, Object> redisTemplate;
    private final DefaultMessageService defaultMessageService;
    private final SolapiProperties solapiProperties;
    private static final Duration OTP_TTL = Duration.ofMinutes(3);
    private static final SecureRandom RND = new SecureRandom();

    /**
     * 핸드폰 인증 API 성공 시 Redis에 인증 정보 저장
     * @param phoneNo  인증된 휴대폰 번호
     * @param isCorrect 외부 API 응답 결과 (true: 인증 성공)
     * @return tempKey  회원가입 단계에서 인증 상태를 확인하기 위한 임시 키
     */
    public String savePhoneAuth(String phoneNo, boolean isCorrect) {

        // 회원가입 전 userId가 없으므로 UUID 기반 임시 키 발급
        String tempKey = UUID.randomUUID().toString();

        // Redis에 저장할 세션 객체 생성
        PhoneAuthSession session = PhoneAuthSession.builder()
                .phoneNo(phoneNo)
                .verified(isCorrect) // 핸드폰 인증 API 성공 시 결과 반영
                .build();

        // TTL 없이 무제한 저장 → 회원가입 완료 후 deletePhoneAuth로 삭제
        redisTemplate.opsForValue().set("phoneAuth:" + tempKey, session);

        return tempKey;
    }

    /**
     * Redis에서 핸드폰 인증 정보 조회
     * - 회원가입 시점에서 tempKey를 이용해 인증된 전화번호와 인증 여부 확인
     * - 값이 없으면 Optional.empty() 반환
     */
    public Optional<PhoneAuthSession> getPhoneAuth(String tempKey) {
        // Redis에서 key = "phoneAuth:{tempKey}" 로 저장된 인증 세션 조회
        PhoneAuthSession session = (PhoneAuthSession) redisTemplate.opsForValue()
                .get("phoneAuth:" + tempKey);

        if (session == null) {
            return Optional.empty(); // 인증 정보 없음
        }
        return Optional.of(session); // 인증 정보 반환
    }

    /**
     * 인증 정보 삭제 (회원가입 완료 후)
     * - 회원가입 절차가 끝나면 Redis에 남아 있는 데이터 삭제
     * - 불필요한 데이터가 Redis에 쌓이지 않도록 정리
     */
    public void deletePhoneAuth(String tempKey) {
        redisTemplate.delete("phoneAuth:" + tempKey);
    }

    public void sendSms(String phoneNo){
        // 인증번호 생성
        String code = generate6DigitCode();

        // Redis 저장 (phoneNo를 키로, TTL 3분 부여)
        PhoneAuthSession session = PhoneAuthSession.builder()
                .phoneNo(phoneNo)
                .otp(code)
                .verified(false)
                .build();
        //( 폰번호 양식 정규화 )
        String normalized = normalizePhone(phoneNo);
        String key = "phoneAuth:" + normalized;
        redisTemplate.opsForValue().set(key, session, OTP_TTL);

        // SMS 발송
        Message message = new Message();
        message.setFrom(solapiProperties.getFrom());
        message.setTo(phoneNo);
        message.setText("[FoBank] " + code + " is your verification code. Do not share it.");

        try{
            defaultMessageService.send(message);
        } catch (SolapiMessageNotReceivedException
                 | SolapiEmptyResponseException
                 | SolapiUnknownException e) {
            throw new CustomException(ErrorCode.EXTERNAL_API_ERROR, "SMS 전송 실패(Solapi)", e);
        } catch (Exception e) {
            throw new CustomException(ErrorCode.EXTERNAL_API_ERROR, "SMS 전송 중 알 수 없는 오류", e);
        }
    }

    public SmsVerifyResponseDTO verifySmsCode(String phoneNo, String code) {
        //검증 로직 ( 폰번호 양식 정규화 )
        String normalized = normalizePhone(phoneNo);
        String key = "phoneAuth:" + normalized;
        PhoneAuthSession session = (PhoneAuthSession) redisTemplate.opsForValue().get(key);


        if (session == null || session.getOtp() == null) {
            throw new CustomException(ErrorCode.PHONE_AUTH_EXPIRED);
        }
        if(!code.equals(session.getOtp())){
            throw new CustomException(ErrorCode.PHONE_AUTH_FAILED);
        }
        redisTemplate.delete(key); // 재사용 방지 위해 삭제

        //tempKey 생성 및 저장
        String tempKey = UUID.randomUUID().toString();
        PhoneAuthSession paSession = PhoneAuthSession.builder()
                .phoneNo(phoneNo)
                .verified(true) // 핸드폰 인증 API 성공 시 결과 반영
                .build();

        redisTemplate.opsForValue().set("phoneAuth:" + tempKey, paSession);

        //반환 : 번호, newUser, tempkey
        return SmsVerifyResponseDTO.builder()
                .phoneNo(phoneNo)
                .newUser(!userRepository.existsByPhoneNo(phoneNo))
                .tempKey(tempKey)
                .build();
    }

    private String generate6DigitCode() {
        // 000000~999999
        return String.format("%06d", RND.nextInt(1_000_000));
    }

    //폰번호 양식 정규화
    private String normalizePhone(String raw) {
        if (raw == null) return null;
        String s = raw.replaceAll("\\D", ""); // 숫자만
        if (s.startsWith("82")) s = "0" + s.substring(2); // +82 → 0
        return s;
    }

}