package com.fobank.backend.common.security;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.domain.user.service.CustomUserDetailsService;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.AuthenticationProvider;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.authentication.configuration.AuthenticationConfiguration;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;

import java.util.List;

/**
 * Spring Security 보안 설정
 * - URL 접근 권한, JWT 필터 적용 위치, 세션 정책, 예외 처리 등을 정의
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
@RequiredArgsConstructor
public class SecurityConfig {

    private final CustomUserDetailsService userDetailsService;   // 사용자 정보 로드
    private final JwtAuthenticationFilter jwtAuthenticationFilter; // JWT 인증 필터

    /**
     * 비밀번호 암호화기
     * - BCrypt: 안전한 단방향 해시 알고리즘
     * - 회원가입 시 PIN/비밀번호 암호화, 로그인 시 검증에 사용
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * AuthenticationProvider (인증 제공자)
     * - DB 기반 로그인 인증을 처리
     */
    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        authProvider.setUserDetailsService(userDetailsService); // DB 사용자 정보 조회
        authProvider.setPasswordEncoder(passwordEncoder());     // 비밀번호 검증 (BCrypt)
        return authProvider;
    }

    /**
     * AuthenticationManager (인증 매니저)
     * - 로그인 요청 시 실제 인증 로직을 실행
     */
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    /**
     * SecurityFilterChain (보안 필터 체인)
     * - 요청별 접근 권한, JWT 필터, 예외 처리 등을 정의
     * - 스프링 시큐리티는 필터 체인 기반으로 동작 → 순서 매우 중요
     */
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                // (1) CSRF 비활성화 (JWT 기반 인증이므로 불필요)
                .csrf(AbstractHttpConfigurer::disable)

                // (2) 세션을 STATELESS로 설정 (JWT 인증만 사용)
                .sessionManagement(session ->
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )

                // (3) CORS 설정 (프론트엔드 앱에서 API 호출 허용)
                .cors(cors -> cors.configurationSource(request -> {
                    var config = new CorsConfiguration();
                    config.setAllowedOriginPatterns(List.of("*")); // TODO: 운영 시 특정 도메인으로 제한
                    config.setAllowedMethods(List.of("GET","POST","PUT","PATCH","DELETE","OPTIONS")); //허용할 메서드
                    config.setAllowedHeaders(List.of("Authorization","Content-Type")); //클라이언트 요청 시 허용할 헤더
                    config.setExposedHeaders(List.of("Authorization")); // 클라이언트에서 Authorization 읽기 가능
                    config.setAllowCredentials(true);
                    return config;
                }))

                // (4) URL별 접근 권한
                .authorizeHttpRequests(authz -> authz

                        // 인증 없이 접근 가능한 API → 화이트리스트 상수 사용
                        .requestMatchers(SecurityWhitelist.AUTH_WHITELIST).permitAll()

                        // 파일 업로드 Presigned URL → 인증 필요
                        .requestMatchers("/ops/s3/**").authenticated()

                        // 공개 파일은 누구나 접근 가능
                        .requestMatchers("/api/files/public/**").permitAll()

                        // 공지사항 조회 API는 누구나 접근 가능
                        .requestMatchers(HttpMethod.GET, "/api/notice", "/api/notice/**").permitAll()

                        // 헬스체크 및 기본 엔드포인트는 누구나 접근 가능
                        .requestMatchers("/actuator/health", "/actuator/info", "/error").permitAll()

                        // 그 외 파일은 인증 필요
                        .requestMatchers("/api/files/**").authenticated()

                        // 관리자 전용 API
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")

                        // 나머지 요청은 모두 JWT 인증 필요
                        .anyRequest().authenticated()
                )

                // (5) 인증 제공자 등록
                .authenticationProvider(authenticationProvider())

                // (6) JWT 인증 필터를 UsernamePasswordAuthenticationFilter 앞에 배치
                // 로그인 시 UsernamePasswordAuthenticationFilter 가 동작하기 전에 JWT 검증 필터 실행
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)

                // (7) 인증/인가 실패 시 처리
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((req, res, ex2) -> {
                            res.setStatus(HttpServletResponse.SC_UNAUTHORIZED); // 401
                            res.setContentType("application/json;charset=UTF-8");
                            res.getWriter().write(
                                    "{\"code\":\"USER_NOT_AUTHENTICATED\",\"message\":\"인증되지 않은 사용자입니다.\"}"
                            );
                        })
                        .accessDeniedHandler((req, res, ex2) -> {
                            res.setStatus(HttpServletResponse.SC_FORBIDDEN); // 403
                            res.setContentType("application/json;charset=UTF-8");
                            res.getWriter().write(
                                    "{\"code\":\"ACCESS_DENIED\",\"message\":\"접근 권한이 없습니다.\"}"
                            );
                        })
                );

        return http.build();
    }
}