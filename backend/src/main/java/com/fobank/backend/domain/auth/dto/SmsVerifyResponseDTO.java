package com.fobank.backend.domain.auth.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.Builder;
import lombok.Getter;

/**
 * 인증 성공 후 클라이언트에 응답으로 내려주는 DTO
 */
@Getter
@Builder
@Schema(name = "SmsVerifyResponseDTO", description = "SMS 인증번호 검증 결과")
public class SmsVerifyResponseDTO {

    @Schema(description = "사용자 휴대폰 번호", example = "01012345678")
    private String phoneNo;

    @Schema(description = "인증번호 일치 여부", example = "true")
    private boolean correct;

    @Schema(description = "신규 사용자 여부", example = "true")
    private boolean newUser;

}
