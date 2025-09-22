package com.fobank.backend.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Getter;

/**
 * 클라이언트에서 인증 요청 시 전달하는 DTO
 */
@Getter
@Schema(name = "SmsVerifyRequestDTO", description = "SMS 인증번호 검증 요청")
public class SmsVerifyRequestDTO {

    @Schema(
            description = "사용자 휴대폰 번호(하이픈 없이)",
            example = "01012345678",
            minLength = 10, maxLength = 11,
            pattern = "^[0-9]{10,11}$",
            requiredMode = Schema.RequiredMode.REQUIRED
    )
    private String phoneNo; // 사용자 휴대폰 번호

    @Schema(
            description = "사용자가 입력한 6자리 인증번호",
            example = "012345",
            minLength = 6, maxLength = 6,
            pattern = "^[0-9]{6}$",
            requiredMode = Schema.RequiredMode.REQUIRED
    )
    private String verificationCode; // 인증번호

}
