package com.fobank.backend.common.redis;

import com.fobank.backend.common.util.JwtUtil;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.stereotype.Service;

import java.util.concurrent.TimeUnit;

@Slf4j
@Service
@RequiredArgsConstructor // final 필드를 생성자 주입 방식으로 자동 처리
public class RedisService {

    // Redis와 통신하는 핵심 객체
    // key, value 모두 문자열로 다루는 Redis 전용 템플릿
    private final StringRedisTemplate redisTemplate;
    private final JwtUtil jwtUtil;

    /**
     * Refresh Token 저장 (userId 별로 1개씩)
     * - key: "refresh:{userId}"
     * - value: refreshToken 문자열
     * - TTL: 만료시간 (expirationMs)
     */
    public void saveRefreshToken(Long userId, String refreshToken, long expirationMs) {
        redisTemplate.opsForValue().set(
                "refresh:" + userId,     // Redis key
                refreshToken,            // Redis value
                expirationMs,            // 유효기간
                TimeUnit.MILLISECONDS    // 시간 단위: 밀리초
        );
    }

    /**
     * Refresh Token 검증
     * - Redis에 저장된 refreshToken과 클라이언트가 보낸 refreshToken을 비교
     * - 같으면 유효, 다르면 무효
     */
    public boolean validateRefreshToken(Long userId, String refreshToken) {
        String saved = redisTemplate.opsForValue().get("refresh:" + userId);

        if (!refreshToken.equals(saved)) {
            // 저장된 값과 다르면 유효하지 않음
            return false;
        }

        // 2. RefreshToken 자체를 검증 (JWT 파싱/유효성 체크)
        try {
            jwtUtil.validateToken(refreshToken); // 만료, 위조 여부 검증
            String type = jwtUtil.getTypeFromToken(refreshToken); // 클레임에서 type 추출
            return "refresh".equals(type); // refresh 토큰만 true 반환
        } catch (Exception e) {
            // 3. 만약 토큰이 만료되었거나 위조되었다면 Redis에서 삭제
            deleteRefreshToken(userId);
            return false;
        }
    }

    /**
     * Access Token 블랙리스트 추가
     * - 로그아웃 시 사용
     * - jti(토큰 고유 ID)를 key로 사용
     * - value는 단순히 "true"
     * - TTL은 토큰의 남은 만료 시간 (만료되면 Redis에서도 자동 삭제됨)
     */
    public void blacklistToken(String jti, long expirationMs) {
        redisTemplate.opsForValue().set(
                "blacklist:" + jti,      // Redis key
                "true",                  // 블랙리스트 표시
                expirationMs,            // 남은 만료 시간만큼만 Redis에 저장
                TimeUnit.MILLISECONDS
        );
    }

    /**
     * Refresh Token 삭제
     * - 로그아웃 시 사용
     * - Redis에서 해당 userId의 RefreshToken 키 제거
     */
    public void deleteRefreshToken(Long userId) {
        redisTemplate.delete("refresh:" + userId);
    }

    /**
     * 블랙리스트 여부 확인
     * - Redis에 "blacklist:{jti}" 가 존재하면 해당 토큰은 무효화된 것
     */
    public boolean isBlacklisted(String jti) {
        //해당 키가 Redis에 존재하는지 확인하는 메서드
        boolean result = redisTemplate.hasKey("blacklist:" + jti);
        return result;
    }

    /** RefreshToken 존재 여부 확인 */
    public boolean hasRefreshToken(Long userId) {
        return redisTemplate.hasKey("refresh:" + userId);
    }
}
