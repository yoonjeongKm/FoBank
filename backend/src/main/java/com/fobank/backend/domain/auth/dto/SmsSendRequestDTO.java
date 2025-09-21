package com.fobank.backend.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Getter
@Schema(name = "SmsSendRequestDTO", description = "SMS 인증번호 전송 요청")
public class SmsSendRequestDTO {
    @Schema(
            description = "사용자 휴대폰 번호(하이픈 없이)",
            example = "01012345678",
            minLength = 10, maxLength = 11,
            pattern = "^[0-9]{10,11}$",
            requiredMode = Schema.RequiredMode.REQUIRED
    )
    private String phoneNo; // 사용자 휴대폰 번호
}
