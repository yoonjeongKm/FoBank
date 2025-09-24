package com.fobank.backend.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

/**
 * PIN 재설정 요청 DTO
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ResetPinRequestDTO {

    @Schema(description = "사용자 전화번호", example = "01012345678", required = true)
    private String phoneNo;

    @Schema(description = "새로운 PIN (6자리)", example = "654321", required = true)
    private String newPinCode;

}
