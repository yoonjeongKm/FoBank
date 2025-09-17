package com.fobank.backend.common.security;

public class SecurityWhitelist {
    public static final String[] AUTH_WHITELIST = {
            // 인증 없이 접근 가능한 API
            "/api/auth/signup",
            "/api/auth/otp/**",
            "/api/auth/pin/reset",
            "/api/auth/pin/login",
            "/api/auth/refresh",
            // "/api/auth/foreigner/**"  // TODO: 외국인 등록증 인증 경로 추가 예정

            // Swagger & Health Check
            "/swagger-ui/**",
            "/api-docs/**",
            "/v3/api-docs/**",
            "/swagger-ui.html",
            "/actuator/health"
    };
}
