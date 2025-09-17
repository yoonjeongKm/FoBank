package com.fobank.backend.common.security;

import com.fobank.backend.domain.user.service.CustomUserDetailsService;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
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

                // (3) CORS 설정 (React Native / 웹 프론트엔드 허용)
                .cors(cors -> cors.configurationSource(request -> {
                    var config = new org.springframework.web.cors.CorsConfiguration();
                    config.setAllowedOriginPatterns(List.of("*")); // TODO: 운영 시 특정 도메인으로 제한
                    config.setAllowedMethods(List.of("GET","POST","PUT","DELETE","OPTIONS"));
                    config.setAllowedHeaders(List.of("Authorization","Content-Type"));
                    config.setExposedHeaders(List.of("Authorization")); // 클라이언트에서 Authorization 읽기 가능
                    config.setAllowCredentials(true);
                    return config;
                }))

                // (4) URL별 접근 권한
                .authorizeHttpRequests(authz -> authz
                        // 인증 없이 접근 가능한 API
                        .requestMatchers(
                                "/api/auth/signup",
                                "/api/auth/otp/**",
                                "/api/auth/pin/**"
                        ).permitAll()

                        // Swagger & Health Check → 공개
                        .requestMatchers(
                                "/swagger-ui/**",
                                "/api-docs/**",
                                "/v3/api-docs/**",
                                "/swagger-ui.html",
                                "/actuator/health"
                        ).permitAll()

                        // 파일 업로드 Presigned URL → 인증 필요
                        .requestMatchers("/ops/s3/**").authenticated()

                        // 공개 파일은 누구나 접근 가능
                        .requestMatchers("/api/files/public/**").permitAll()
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
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)

                // (7) 인증/인가 실패 시 처리 (기본적인 401/403 응답)
                // 실제 서비스에서는 CustomException + GlobalExceptionHandler로 처리하는 게 더 바람직
                .exceptionHandling(ex -> ex
                        .authenticationEntryPoint((req, res, ex2) ->
                                res.sendError(HttpServletResponse.SC_UNAUTHORIZED, "인증이 필요합니다."))
                        .accessDeniedHandler((req, res, ex2) ->
                                res.sendError(HttpServletResponse.SC_FORBIDDEN, "접근 권한이 없습니다."))
                );

        return http.build();
    }
}