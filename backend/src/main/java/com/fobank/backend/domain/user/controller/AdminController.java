package com.fobank.backend.domain.user.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.common.util.JwtUtil;
import com.fobank.backend.domain.auth.dto.TokenResponseDTO;
import com.fobank.backend.domain.user.dto.AdminSignupRequestDTO;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.service.AdminService;
import lombok.RequiredArgsConstructor;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/public/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final JwtUtil jwtUtil;

    // 관리자 회원가입
    @PostMapping("/signup")
    public ApiResponseDTO<?> createAdmin(@RequestBody AdminSignupRequestDTO request) {
        
        // 1. 회원가입 처리
        User admin = adminService.createAdmin(request);

        // 2. Access / Refresh Token 발급
        String accessToken = jwtUtil.generateAccessToken(admin);
        String refreshToken = jwtUtil.generateRefreshToken(admin);

        // 3. 만료 시간 (ms → 초)
        long expiredIn = jwtUtil.getAccessTokenExpiration() / 1000;

        // 4. DTO 반환
        TokenResponseDTO response = new TokenResponseDTO(accessToken, refreshToken, expiredIn);

        return ApiResponseDTO.success(SuccessCode.USER_SIGNUP_SUCCESS, response);

    }
}
