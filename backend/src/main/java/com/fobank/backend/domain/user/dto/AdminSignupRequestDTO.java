package com.fobank.backend.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * 관리자 계정 생성 요청 DTO
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminSignupRequestDTO {

    @Schema(description = "휴대폰 인증 tempKey", example = "abcd-efgh-1234")
    private String tempKey;

    @Schema(description = "관리자 이메일", example = "admin@test.com")
    private String email;

    @Schema(description = "이름(First Name)", example = "길동")
    private String firstNm;

    @Schema(description = "성(Last Name)", example = "홍")
    private String lastNm;

    @Schema(description = "6자리 PIN 코드", example = "123456")
    private String pinCode; // 관리자도 로그인용 PIN 필요
}
