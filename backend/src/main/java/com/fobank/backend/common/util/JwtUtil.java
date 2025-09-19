package com.fobank.backend.common.util;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.redis.RedisService;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.domain.user.entity.User;
import io.jsonwebtoken.*;
import jakarta.annotation.PostConstruct;
import lombok.Getter;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.security.Key;
import java.security.KeyFactory;
import java.security.PrivateKey;
import java.security.PublicKey;
import java.security.spec.PKCS8EncodedKeySpec;
import java.security.spec.X509EncodedKeySpec;
import java.util.Base64;
import java.util.Date;
import java.util.UUID;

// TODO: refresh 토큰 redis 저장

/**
 * JWT 토큰 생성 및 검증 유틸리티 클래스
 * FoBank JWT 관리 담당
 */
@Slf4j
@Getter
@Component
public class JwtUtil {

    private final RedisService redisService;

    public JwtUtil(RedisService redisService) {
        this.redisService = redisService;
    }

    @Value("${jwt.private-key-path}")
    private String privateKeyPath;
    private PrivateKey privateKey;

    @Value("${jwt.public-key-path}")
    private String publicKeyPath;
    private PublicKey publicKey;

    @Value("${jwt.access-token.expiration}")
    private Long accessTokenExpiration;

    @Value("${jwt.refresh-token.expiration}")
    private Long refreshTokenExpiration;

    // PEM 형식 키 파일 읽기
    private byte[] readKeyBytes(Resource keyFile) throws IOException {
        // PEM 파일의 모든 내용을 문자열로 읽어옴
        String keyContent = new String(keyFile.getInputStream().readAllBytes());
        // PEM 헤더/푸터 제거 (예: -----BEGIN PRIVATE KEY-----, -----END PRIVATE KEY-----)
        keyContent = keyContent.replaceAll("-----BEGIN (.*)-----", "")
                .replaceAll("-----END (.*)-----", "")
                // PEM 파일 내 줄바꿈/공백 제거
                .replaceAll("\\s", "");
        // Base64로 인코딩된 키 문자열을 디코딩하여 바이트 배열로 변환
        return Base64.getDecoder().decode(keyContent);
    }

    //Bean 초기화 단계에서 딱 한 번 실행되는 초기화 로직
    // PrivateKey/PublicKey 객체 만들기
    @PostConstruct
    public void init() throws Exception {
        //RSA 알고리즘을 사용할 수 있는 KeyFactory 객체 생성
        KeyFactory keyFactory = KeyFactory.getInstance("RSA");

        // ===================== Private Key 로드 =====================
        // application.yml에서 주입받은 privateKeyPath는 보통 "file:/경로" 형식
        // "file:" 접두사를 제거하고 실제 파일 경로만 추출
        String privateKeyFilePath = privateKeyPath.replace("file:", "");

        // 해당 경로를 이용해 파일을 Resource 객체로 감싸줌
        Resource privateKeyResource = new FileSystemResource(privateKeyFilePath);

        // PEM 파일에서 순수한 바이트 배열 추출 (Base64 디코딩 완료된 상태)
        byte[] privateKeyBytes = readKeyBytes(privateKeyResource);

        // PKCS#8: 개인키 저장 표준 포맷 (Private Key 스펙 정의)
        PKCS8EncodedKeySpec privateKeySpec = new PKCS8EncodedKeySpec(privateKeyBytes);

        // KeyFactory를 통해 PrivateKey 객체 생성
        privateKey = keyFactory.generatePrivate(privateKeySpec);

        // ===================== Public Key 로드 =====================
        // application.yml에서 주입받은 publicKeyPath도 "file:/경로" → "file:" 제거
        String publicKeyFilePath = publicKeyPath.replace("file:", "");

        // 공개키 파일을 Resource 객체로 감싸줌
        Resource publicKeyResource = new FileSystemResource(publicKeyFilePath);

        // PEM 파일에서 순수한 공개키 바이트 배열 추출
        byte[] publicKeyBytes = readKeyBytes(publicKeyResource);

        // X.509: 공개키 저장 표준 포맷 (Public Key 스펙 정의)
        X509EncodedKeySpec publicKeySpec = new X509EncodedKeySpec(publicKeyBytes);

        // KeyFactory를 통해 PublicKey 객체 생성
        publicKey = keyFactory.generatePublic(publicKeySpec);
    }

    /**
     * Access Token 생성
     * - 개인정보는 절대 포함하지 않음
     * - userId, role, type 만 포함
     *  인증/인가용 → role 클레임 포함 (실제 API 요청 인증에 사용됨)
     */
    public String generateAccessToken(User user) {
        // 현재 시각 (토큰 발급 시간 기준)
        Date now = new Date();
        // 토큰 만료 시각 (현재 시각 + accessTokenExpiration 값)
        Date expiryDate = new Date(now.getTime() + accessTokenExpiration);

        // JWT 빌더를 사용하여 토큰 생성
        return Jwts.builder()
                // jti (토큰 고유 ID)
                .setId(user.getUserKey())
                // 발급자
                .setIssuer("FoBank")
                // 대상자
                .setAudience("FoBank-Client")
                // 토큰 주제(Subject) 설정 → 일반적으로 사용자 식별자(userId) 저장
                .setSubject(String.valueOf(user.getUserId()))
                // 추가적인 사용자 정보(클레임) 저장, USER/ADMIN 구분
                .claim("role", user.getRole())
                // type: access 토큰임을 명시 (refresh 토큰과 구분하기 위함)
                .claim("type", "access")
                // 토큰 발급 시간
                .setIssuedAt(now)
                // 토큰 만료 시간
                .setExpiration(expiryDate)
                // 서명 생성 (RSA-SHA256 알고리즘, PrivateKey 사용)
                .signWith((Key) privateKey, SignatureAlgorithm.RS256)
                // 최종적으로 JWT 문자열로 압축
                .compact();
    }

    /**
     * Refresh Token 생성
     * - userId와 type만 포함
     * 단순 재발급용 → userId, type 정도만 포함(서버에서만 활용)
     */
    public String generateRefreshToken(User user) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + refreshTokenExpiration);

        return Jwts.builder()
                .setId(user.getUserKey())
                .setIssuer("FoBank")
                .setAudience("FoBank-Client")
                .setSubject(String.valueOf(user.getUserId()))
                .claim("type", "refresh")
                .setIssuedAt(now)
                .setExpiration(expiryDate)
                // 서명 생성 (RSA-SHA256 알고리즘, PrivateKey 사용)
                .signWith(privateKey, SignatureAlgorithm.RS256)
                .compact();
    }

    /** 토큰에서 userId 추출 */
    public Long getUserIdFromToken(String token) {
        return Long.valueOf(parseClaims(token).getSubject());
    }

    /** 토큰에서 role 추출 */
    public String getRoleFromToken(String token) {
        return parseClaims(token).get("role", String.class);
    }

    /** 토큰에서 type 추출 */
    public String getTypeFromToken(String token) {
        return parseClaims(token).get("type", String.class);
    }

    /** 토큰에서 jti 추출 */
    public String getJti(String token) {
        return parseClaims(token).getId();
    }

    /** 토큰 유효성 검증 (예외 처리) */
    public void validateToken(String token) {
        try {
            Claims claims = parseClaims(token);
            String jti = claims.getId();

            //예외가 발생하지 않았다면 토큰이 유효한 것 → true 반환
            // 로그에 userId 기록
            log.debug("토큰 검증 성공 - userId: {}", claims.getSubject());

            // 추가됨: Redis 블랙리스트 체크
            if (redisService.isBlacklisted(jti)) {
                throw new CustomException(ErrorCode.INVALID_TOKEN);
            }

        } catch (ExpiredJwtException e) {
            //만료된 토큰 요청 발생
            throw new CustomException(ErrorCode.EXPIRED_TOKEN);
        } catch (JwtException e) {
            //만료 외의 문제
            throw new CustomException(ErrorCode.INVALID_TOKEN);
        }
    }

    /**
     * 토큰 유효성 검증 (단순 체크 로직, null-safe)
     */
    public boolean isValid(String token) {
        if (token == null || token.isBlank()) {
            return false;
        }
        try {
            parseClaims(token);
            return true;
        } catch (JwtException e) {
            return false;
        }
    }

    /**
     * 토큰 만료 여부 확인
     * - Claims 안의 만료 시간과 현재 시간 비교
     * - 만료 시간이 현재보다 이전이면 true (이미 만료됨)
     * - 만료된 토큰일 경우 ExpiredJwtException이 발생하므로 true 반환
     */
    public boolean isTokenExpired(String token) {
        //정상 토큰 → try 안에서 만료 여부 체크 (true/false)
        try {
            return parseClaims(token).getExpiration().before(new Date());
            //만료된 토큰 → parseClaims()에서 예외 발생 → catch 진입 → 무조건 true
        } catch (ExpiredJwtException e) {
            return true;
        }
    }

    /** Claims 파싱 */
    private Claims parseClaims(String token) {
        return Jwts.parserBuilder()//JWT 문자열을 해석할 객체를 준비

                //서명 검증을 위해 PublicKey를 등록
                //토큰을 만들 때 사용한 키와 같아야만 성공적으로 검증됨
                //다르면 → SignatureException (JWT 위조 의심)
                .setSigningKey(publicKey)

                // 서버 간 시간차 허용 (30초)
                .setAllowedClockSkewSeconds(30)

                //설정이 끝난 Parser 객체를 생성.
                .build()

                //전달받은 token을 파싱
                //동시에 헤더를 읽고 서명 검증 Payload 해석
                //만약 형식이 잘못됐거나, 서명이 틀리거나, 만료됐다면 → 예외 발생
                .parseClaimsJws(token)

                //JWT의 Payload 부분(Claims) 만 추출해서 반환
                .getBody();
    }

    /**
     * Bearer 접두사 제거 (null-safe)
     * - Authorization 헤더는 보통 "Bearer <token>" 형태로 전달
     * - "Bearer " 부분을 잘라내고 실제 토큰만 반환
     * - null 또는 형식이 잘못되면 null 반환
     */
    public String resolveToken(String bearerToken) {
        if (bearerToken == null) {
            return null;
        }
        if (bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7).trim(); // "Bearer " 제거
        }
        return null; // 형식이 올바르지 않음
    }

    /** 남은 만료 시간(ms) */
    public long getRemainingExpirationTime(String token) {
        Date now = new Date();
        return parseClaims(token).getExpiration().getTime() - now.getTime();
    }
}