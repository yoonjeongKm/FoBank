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
            "/api/arc/verify",
            "/api/cards/products",
            "/api/cards/products/**",

            // Swagger & Health Check
            "/swagger-ui/**",
            "/api-docs/**",
            "/v3/api-docs/**",
            "/swagger-ui.html",
            "/actuator/health",
            "/api/actuator/health",
            "/error",

            //데이터 저장용
            "/api/merchant/save"
    };
}
