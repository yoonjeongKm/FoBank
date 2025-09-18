package com.fobank.backend.domain.user.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.common.util.JwtUtil;
import com.fobank.backend.domain.auth.dto.TokenResponseDTO;
import com.fobank.backend.domain.auth.service.PhoneAuthService;
import com.fobank.backend.domain.user.dto.SignupRequestDTO;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.service.UserService;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {

    private final UserService userService;
    private final JwtUtil jwtUtil;

    //회원가입
    @PostMapping("/signup")
    public ApiResponseDTO<?> signup(@RequestBody SignupRequestDTO request) {
        // 1. 회원가입 처리
        User user = userService.signup(request);

        // 2. Access / Refresh Token 발급
        String accessToken = jwtUtil.generateAccessToken(user);
        String refreshToken = jwtUtil.generateRefreshToken(user);

        // 3. 만료 시간 (ms → 초)
        long expiredIn = jwtUtil.getAccessTokenExpiration() / 1000;

        // 4. DTO 반환
        TokenResponseDTO response = new TokenResponseDTO(accessToken, refreshToken, expiredIn);

        return ApiResponseDTO.success(SuccessCode.USER_SIGNUP_SUCCESS, response);
    }

    };



