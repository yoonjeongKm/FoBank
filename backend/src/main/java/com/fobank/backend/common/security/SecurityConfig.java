package com.fobank.backend.common.security;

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
import com.fobank.backend.domain.user.service.CustomUserDetailsService;

//TODO: 체크
/**
 * - 어떤 경로를 열어둘지, 어떤 경로는 토큰이 필요할지 결정
 * - 회원가입/본인인증/PIN 인증 API는 인증 없이 접근 가능
 * - 그 외 API는 JWT 토큰이 필요하도록 강제
 */
@Configuration
@EnableWebSecurity
@EnableMethodSecurity(prePostEnabled = true)
@RequiredArgsConstructor
public class SecurityConfig {

    // DB에서 사용자 정보를 불러오는 커스텀 서비스 (Spring Security 표준 UserDetailsService 구현체)
    private final CustomUserDetailsService userDetailsService;

    // 모든 요청에서 JWT를 검사하는 커스텀 필터
    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    /**
     * 비밀번호 암호화기 (PasswordEncoder)
     * - BCrypt: 금융권에서도 권장되는 강력한 단방향 해시 알고리즘
     * - 비밀번호를 평문으로 저장하지 않고 해시 처리해서 DB에 저장
     */
    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * AuthenticationProvider (인증 제공자)
     * - DaoAuthenticationProvider: DB 기반으로 사용자 정보(username, password)를 조회하고 검증
     * - CustomUserDetailsService + BCryptPasswordEncoder를 묶어서 사용
     */
    @Bean
    public AuthenticationProvider authenticationProvider() {
        DaoAuthenticationProvider authProvider = new DaoAuthenticationProvider();
        // 사용자 정보 조회 담당 (DB → User 엔티티 조회)
        authProvider.setUserDetailsService(userDetailsService);
        // 비밀번호 비교 시 BCrypt 알고리즘 적용
        authProvider.setPasswordEncoder(passwordEncoder());
        return authProvider;
    }

    /**
     * AuthenticationManager (인증 매니저)
     * - 로그인 시도 시 실제 인증 로직을 실행하는 매니저
     * - 내부적으로 authenticationProvider를 호출하여 인증 처리
     */
    @Bean
    public AuthenticationManager authenticationManager(AuthenticationConfiguration config) throws Exception {
        return config.getAuthenticationManager();
    }

    /**
     * SecurityFilterChain (보안 필터 체인)
     * - HTTP 요청마다 어떤 보안 규칙을 적용할지 정의
     * - URL 경로별 접근 권한, JWT 필터 적용 위치 등을 설정
     */
    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http
                // (1) CSRF 보안 비활성화
                // - CSRF: 웹 브라우저 세션을 악용한 요청 위조 공격 방어
                // - 우리는 세션을 쓰지 않고, JWT 기반이므로 불필요 → disable
                .csrf(AbstractHttpConfigurer::disable)

                // (2) 세션 관리 정책
                .sessionManagement(session ->
                        // STATELESS: 세션을 생성하지 않음. (매 요청마다 JWT로만 인증)
                        session.sessionCreationPolicy(SessionCreationPolicy.STATELESS)
                )

                // (3) URL별 접근 권한 설정
                .authorizeHttpRequests(authz -> authz
                        // 인증 없이 접근 허용되는 API
                        .requestMatchers(
                                "/api/auth/signup",     // 회원가입 API
                                "/api/auth/verify-sms", // 휴대폰 본인인증 API
                                "/api/auth/pin"         // PIN 인증 API
                        ).permitAll()

                        // Swagger UI & API 문서 & Health Check도 공개 허용
                        .requestMatchers(
                                "/swagger-ui/**",
                                "/api-docs/**",
                                "/v3/api-docs/**",
                                "/swagger-ui.html",
                                "/actuator/health"
                        ).permitAll()

                        //  S3 Presigned URL 발급 관련 API
                        // - 업로드 URL 발급은 반드시 로그인한 사용자만 가능해야 안전 → 인증 필요
                        .requestMatchers("/ops/s3/**").authenticated()

                        //  파일 관련 API
                        // - /api/files/public/** → 약관 PDF 같은 공개 자료 → 누구나 접근 가능
                        .requestMatchers("/api/files/public/**").permitAll()
                        // - /api/files/** → 그 외 파일은 개인 데이터일 수 있으므로 인증 필요
                        .requestMatchers("/api/files/**").authenticated()

                        // 관리자 전용 API
                        // - ADMIN 권한이 있는 사용자만 접근 가능
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")

                        // 나머지 모든 요청은 JWT 인증 필수
                        .anyRequest().authenticated()
                )

                // (4) 인증 제공자 등록
                .authenticationProvider(authenticationProvider())

                // (5) JWT 인증 필터 등록
                // - UsernamePasswordAuthenticationFilter (기본 로그인 필터) 실행 전에
                //   우리가 만든 JwtAuthenticationFilter를 먼저 실행시켜 JWT 확인
                .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class);

        // 최종적으로 SecurityFilterChain 객체를 빌드해서 Spring Context에 등록
        return http.build();
    }
}