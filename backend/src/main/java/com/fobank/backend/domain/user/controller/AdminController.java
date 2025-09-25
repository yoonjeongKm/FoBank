package com.fobank.backend.domain.user.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.common.util.JwtUtil;
import com.fobank.backend.domain.auth.dto.TokenResponseDTO;
import com.fobank.backend.domain.user.dto.AdminSignupRequestDTO;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.service.AdminService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@Tag(name = "관리자 계정", description = "관리자 계정 관련 API")
@RestController
@RequestMapping("/api/public/admin")
@RequiredArgsConstructor
public class AdminController {

    private final AdminService adminService;
    private final JwtUtil jwtUtil;

    @Operation(
            summary = "관리자 회원가입",
            description = "관리자 계정을 신규 생성합니다. " +
                    "가입 과정에서 휴대폰 본인인증을 확인하고, PIN 코드를 해시화하여 저장하며, " +
                    "SSAFY OpenAPI 외부 회원가입을 연동합니다. " +
                    "가입 완료 후 AccessToken과 RefreshToken을 발급합니다."
    )
    @PostMapping("/signup")
    public ApiResponseDTO<?> createAdmin(
            @RequestBody AdminSignupRequestDTO request) {

        // 1. 회원가입 처리
        User admin = adminService.createAdmin(request);

        // 2. Access / Refresh Token 발급
        String accessToken = jwtUtil.generateAccessToken(admin);
        String refreshToken = jwtUtil.generateRefreshToken(admin);

        // 3. 만료 시간 (ms → 초)
        long expiredIn = jwtUtil.getAccessTokenExpiration() / 1000;

        // 4. 응답 DTO 반환
        TokenResponseDTO response = new TokenResponseDTO(accessToken, refreshToken, expiredIn);

        return ApiResponseDTO.success(SuccessCode.USER_SIGNUP_SUCCESS, response);
    }
}
