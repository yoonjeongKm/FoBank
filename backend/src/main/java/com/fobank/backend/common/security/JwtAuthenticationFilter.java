package com.fobank.backend.common.security;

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
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

//TODO: 체크
/**
 * JWT 인증 필터
 * - PIN 인증 성공 후 발급된 토큰만 검증
 * - 회원가입/본인인증/PIN 인증 API는 예외 처리
 */
@Slf4j
@Component
@RequiredArgsConstructor
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtUtil jwtUtil;
    private final CustomUserDetailsService userDetailsService;

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {

        String requestPath = request.getRequestURI();

        // (1) 회원가입, 본인인증, PIN 인증 API는 토큰 검증 건너뜀
        if (requestPath.startsWith("/api/auth/signup")
                || requestPath.startsWith("/api/auth/verify-sms")
                || requestPath.startsWith("/api/auth/pin")) {
            filterChain.doFilter(request, response);
            return;
        }

        // (2) Authorization 헤더에서 JWT 추출
        String authHeader = request.getHeader("Authorization");
        String token = null;
        Long userId = null;

        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            token = jwtUtil.resolveToken(authHeader);

            // 토큰 유효성 검증 및 userId 추출
            if (token != null && jwtUtil.isValid(token)) {
                try {
                    userId = jwtUtil.getUserIdFromToken(token);
                } catch (Exception e) {
                    log.error("JWT 토큰에서 userId 추출 실패: {}", e.getMessage());
                }
            }
        }

        // (3) userId가 있고, 아직 인증 정보가 없는 경우 SecurityContext에 세팅
        if (userId != null && SecurityContextHolder.getContext().getAuthentication() == null) {
            try {
                // DB에서 사용자 로드 (UserDetailsService는 기본적으로 username을 받음 → userId를 문자열로 변환)
                UserDetails userDetails = userDetailsService.loadUserByUsername(String.valueOf(userId));

                // 토큰이 여전히 유효한지 이중 검증
                jwtUtil.validateToken(token);

                // 인증 객체 생성
                UsernamePasswordAuthenticationToken authToken =
                        new UsernamePasswordAuthenticationToken(
                                userDetails,
                                null,
                                userDetails.getAuthorities()
                        );

                authToken.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));

                SecurityContextHolder.getContext().setAuthentication(authToken);

            } catch (Exception e) {
                log.error("JWT 인증 처리 중 오류 발생: {}", e.getMessage());
            }
        }

        // (4) 다음 필터로 진행
        filterChain.doFilter(request, response);
    }
}
