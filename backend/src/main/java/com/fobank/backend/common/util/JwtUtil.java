package com.fobank.backend.common.util;

import com.fobank.backend.common.exception.CustomException;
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

@Slf4j
@Getter
@Component
public class JwtUtil {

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
        String keyContent = new String(keyFile.getInputStream().readAllBytes());
        keyContent = keyContent.replaceAll("-----BEGIN (.*)-----", "")
                .replaceAll("-----END (.*)-----", "")
                .replaceAll("\\s", "");
        return Base64.getDecoder().decode(keyContent);
    }

    @PostConstruct
    public void init() throws Exception {
        KeyFactory keyFactory = KeyFactory.getInstance("RSA");

        // Private Key
        String privateKeyFilePath = privateKeyPath.replace("file:", "");
        Resource privateKeyResource = new FileSystemResource(privateKeyFilePath);
        byte[] privateKeyBytes = readKeyBytes(privateKeyResource);
        PKCS8EncodedKeySpec privateKeySpec = new PKCS8EncodedKeySpec(privateKeyBytes);
        privateKey = keyFactory.generatePrivate(privateKeySpec);

        // Public Key
        String publicKeyFilePath = publicKeyPath.replace("file:", "");
        Resource publicKeyResource = new FileSystemResource(publicKeyFilePath);
        byte[] publicKeyBytes = readKeyBytes(publicKeyResource);
        X509EncodedKeySpec publicKeySpec = new X509EncodedKeySpec(publicKeyBytes);
        publicKey = keyFactory.generatePublic(publicKeySpec);
    }

    /** Access Token 생성 */
    public String generateAccessToken(User user) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + accessTokenExpiration);

        return Jwts.builder()
                .setId(UUID.randomUUID().toString())
                .setIssuer("FoBank")
                .setAudience("FoBank-Client")
                .setSubject(String.valueOf(user.getUserId()))
                .claim("role", user.getRole())
                .claim("type", "access")
                .setIssuedAt(now)
                .setExpiration(expiryDate)
                .signWith((Key) privateKey, SignatureAlgorithm.RS256)
                .compact();
    }

    /** Refresh Token 생성 */
    public String generateRefreshToken(User user) {
        Date now = new Date();
        Date expiryDate = new Date(now.getTime() + refreshTokenExpiration);

        return Jwts.builder()
                .setId(UUID.randomUUID().toString())
                .setIssuer("FoBank")
                .setAudience("FoBank-Client")
                .setSubject(String.valueOf(user.getUserId()))
                .claim("type", "refresh")
                .setIssuedAt(now)
                .setExpiration(expiryDate)
                .signWith(privateKey, SignatureAlgorithm.RS256)
                .compact();
    }

    /** Claims 파싱 */
    private Claims parseClaims(String token) {
        return Jwts.parserBuilder()
                .setSigningKey(publicKey)
                .setAllowedClockSkewSeconds(30)
                .build()
                .parseClaimsJws(token)
                .getBody();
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

    /** 토큰 유효성 검증 (예외 발생시 throw) */
    public void validateToken(String token) {
        try {
            Claims claims = parseClaims(token);
        } catch (ExpiredJwtException e) {
            throw new CustomException(ErrorCode.EXPIRED_TOKEN);
        } catch (JwtException e) {
            throw new CustomException(ErrorCode.INVALID_TOKEN);
        }
    }

    /** 단순 유효성 체크 */
    public boolean isValid(String token) {
        if (token == null || token.isBlank()) return false;
        try {
            parseClaims(token);
            return true;
        } catch (JwtException e) {
            return false;
        }
    }

    /** Bearer 제거 */
    public String resolveToken(String bearerToken) {
        if (bearerToken == null) return null;
        if (bearerToken.startsWith("Bearer ")) {
            return bearerToken.substring(7).trim();
        }
        return null;
    }

    /** 남은 만료 시간(ms) */
    public long getRemainingExpirationTime(String token) {
        Date now = new Date();
        return parseClaims(token).getExpiration().getTime() - now.getTime();
    }

    /** Access Token 만료 시간(초 단위) */
    public int getAccessTokenValiditySeconds() {
        return (int) (accessTokenExpiration / 1000);
    }

    /** Refresh Token 만료 시간(초 단위) */
    public int getRefreshTokenValiditySeconds() {
        return (int) (refreshTokenExpiration / 1000);
    }
}