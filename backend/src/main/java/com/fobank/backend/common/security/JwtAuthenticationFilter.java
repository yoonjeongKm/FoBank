package com.fobank.backend.common.security;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.redis.RedisService;
import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.common.util.JwtUtil;
import com.fobank.backend.domain.user.service.CustomUserDetailsService;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.util.AntPathMatcher;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * JWT 인증 필터(모든 요청을 가로채서 JWT가 유효한지 확인하고, 맞으면 SecurityContext에 인증 정보를 세팅)
 * - PIN 인증 성공 후 발급된 토큰만 검증
 * - 회원가입/본인인증/PIN 인증/외국인 등록증 인증 API는 예외 처리
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final RedisService redisService; // 블랙리스트 조회용
    private final CustomUserDetailsService userDetailsService;
    private final AntPathMatcher pathMatcher = new AntPathMatcher();

    // JWT 검증을 제외할 API 경로
    private static final String[] EXCLUDED_PATHS = SecurityWhitelist.AUTH_WHITELIST;

    //모든 HTTP 요청이 이 메서드를 거침
    @Override
    protected void doFilterInternal(HttpServletRequest request,
                                    HttpServletResponse response,
                                    FilterChain filterChain) throws ServletException, IOException {

        String requestPath = request.getRequestURI();

        // (1) 화이트리스트 api 경로는 건너뛰기
        if (isExcludedPath(requestPath)) {
            filterChain.doFilter(request, response);
            return;
        }

        try {
            // (2) 요청 헤더에서 userId 추출
            Long userId = getUserIdFromRequest(request);

            // (3) userId가 있고, 아직 인증 정보가 없는 경우 SecurityContext에 세팅
            if (userId != null && SecurityContextHolder.getContext().getAuthentication() == null) {
                UserDetails userDetails = userDetailsService.loadUserByUsername(String.valueOf(userId));

                // 인증 객체 생성
                UsernamePasswordAuthenticationToken authToken =
                        new UsernamePasswordAuthenticationToken(
                                userDetails,
                                null,
                                userDetails.getAuthorities()
                        );

                // 어느 세션에서, 어느 IP로 들어온 요청인지 추가 정보(필수는 아님)
                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                // 인증 객체 SecurityContext에 세팅
                SecurityContextHolder.getContext().setAuthentication(authToken);
            }

            // (4) 다음 필터로 진행
            filterChain.doFilter(request, response);

        } catch (io.jsonwebtoken.ExpiredJwtException e) {
            log.warn("JWT 토큰 만료: {}", e.getMessage());
            handleAuthException(response, ErrorCode.EXPIRED_TOKEN);

        } catch (io.jsonwebtoken.JwtException e) {
            log.error("JWT 유효성 검증 실패: {}", e.getMessage());
            handleAuthException(response, ErrorCode.INVALID_TOKEN);

        } catch (CustomException e) {
            log.error("JWT 인증 실패: {}", e.getErrorCode().getMessage());
            handleAuthException(response, e.getErrorCode());

        } catch (Exception e) {
            log.error("JWT 필터 처리 중 알 수 없는 오류 발생: {}", e.getMessage());
            handleAuthException(response, ErrorCode.INTERNAL_SERVER_ERROR);
        }
    }

    // 요청 경로와 제외한 경로 동일한 지 확인(화이트 리스트)
    private boolean isExcludedPath(String requestPath) {
        for (String path : EXCLUDED_PATHS) {
            if (pathMatcher.match(path, requestPath)) {
                return true;
            }
        }
        return false;
    }

    // 헤더에서 토큰 파싱 & userId 추출
    private Long getUserIdFromRequest(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return null; // 토큰이 요청 헤더에 없을때
        }

        String token = jwtUtil.resolveToken(authHeader);

        // (A) 토큰 유효성 검증 (서명/만료 등)
        jwtUtil.validateToken(token);

        // (B) 로그아웃된 토큰(블랙리스트) 여부 확인
        String jti = jwtUtil.getJti(token);
        if (redisService.isBlacklisted(jti)) {
            log.warn("로그아웃된 토큰 사용 시도: jti={}", jti);
            throw new CustomException(ErrorCode.INVALID_TOKEN);
        }

        // (C) 최종적으로 userId 반환
        return jwtUtil.getUserIdFromToken(token);
    }

    // 예외 발생 시 JSON 응답 반환
    private void handleAuthException(HttpServletResponse response, ErrorCode errorCode) throws IOException {
        response.setStatus(errorCode.getHttpStatus().value());
        response.setContentType("application/json; charset=UTF-8");

        ApiResponseDTO<?> errorResponse = ApiResponseDTO.fail(errorCode);
        String json = new ObjectMapper().writeValueAsString(errorResponse);

        response.getWriter().write(json);
        response.getWriter().flush();
    }
}
