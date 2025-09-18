package com.fobank.backend.domain.auth.service;

import com.fobank.backend.domain.auth.model.PhoneAuthSession;
import lombok.RequiredArgsConstructor;
import org.springframework.data.redis.core.RedisTemplate;
import org.springframework.stereotype.Service;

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

    private final RedisTemplate<String, Object> redisTemplate;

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
}