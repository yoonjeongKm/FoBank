package com.fobank.backend.domain.auth.service;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.redis.RedisService;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.common.util.JwtUtil;
import com.fobank.backend.domain.auth.dto.TokenResponseDTO;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final JwtUtil jwtUtil;
    private final RedisService redisService;
    private final UserRepository userRepository; // 실제 DB 조회용

    // 로그인 시 토큰 발급
//    public TokenResponseDTO login(User user) {
//        String accessToken = jwtUtil.generateAccessToken(user);
//        String refreshToken = jwtUtil.generateRefreshToken(user);
//
//        // RefreshToken Redis 저장
//        redisService.saveRefreshToken(
//                user.getUserId(),
//                refreshToken,
//                jwtUtil.getRefreshTokenExpiration()
//        );
//
//        return new TokenResponseDTO(
//                accessToken,
//                refreshToken,
//                jwtUtil.getRemainingExpirationTime(accessToken) // 실제 남은 시간 반환
//        );
//    }

    // 로그아웃 (AccessToken 블랙리스트 처리 + RefreshToken 삭제)
//    public void logout(String accessToken, Long userId) {
//        String jti = jwtUtil.getJti(accessToken);
//        long remaining = jwtUtil.getRemainingExpirationTime(accessToken);
//
//        // AccessToken 블랙리스트 등록
//        redisService.blacklistToken(jti, remaining);
//
//        // RefreshToken 삭제
//        redisService.deleteRefreshToken(userId); // 깔끔하게 삭제
//    }

    // Refresh Token으로 AccessToken + RefreshToken 재발급
    public TokenResponseDTO reissue(String refreshToken, Long userId) {
        // 1. Refresh Token 검증
        if (!redisService.validateRefreshToken(userId, refreshToken)) {
            throw new CustomException(ErrorCode.INVALID_TOKEN);
        }

        // 2. DB에서 유저 조회
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.INVALID_TOKEN));

        // 3. 새 AccessToken & 새 RefreshToken 발급
        String newAccessToken = jwtUtil.generateAccessToken(user);
        String newRefreshToken = jwtUtil.generateRefreshToken(user);

        // 4. Redis에 새 RefreshToken 저장 (기존 토큰은 자동 덮어쓰기)
        redisService.saveRefreshToken(
                user.getUserId(),
                newRefreshToken,
                jwtUtil.getRefreshTokenExpiration()
        );

        // 5. DTO 반환
        return new TokenResponseDTO(
                newAccessToken,
                newRefreshToken,
                jwtUtil.getRemainingExpirationTime(newAccessToken)
        );
}
}