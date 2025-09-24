package com.fobank.backend.common.security;

public class SecurityWhitelist {
    public static final String[] AUTH_WHITELIST = {
            // 인증 없이 접근 가능한 API
            "/api/user/signup",
            "/api/auth/otp/**",
            "/api/user/pin/reset",
            "/api/user/refresh",
            "/api/public/admin/signup",
            "/api/user/login",
            "/api/notice/**",
            "/api/notice",
            "/api/accounts/deposit",
            "/api/accounts/withdrawal",
            "/api/user/email",
            "/api/user/pin/reset",
            "/api/agreements/search",
            "/api/qr/payment",
            "/api/account-products",
            "/api/account-products/**",
            // "/api/user/foreigner/**"  // TODO: 외국인 등록증 인증 경로 추가 예정

            // Swagger & Health Check
            "/swagger-ui/**",
            "/api-docs/**",
            "/v3/api-docs/**",
            "/swagger-ui.html",
            "/actuator/health",
            "/api/actuator/health",
            "/error",

            //test
            "/api/cards/products",
            "/api/cards/products/**",

            //데이터 저장용
            "/api/merchant/save"
    };
}
