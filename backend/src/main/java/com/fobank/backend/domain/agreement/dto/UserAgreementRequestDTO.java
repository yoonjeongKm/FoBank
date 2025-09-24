package com.fobank.backend.domain.agreement.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

/**
 * 사용자 약관 동의 요청 DTO
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserAgreementRequestDTO {

    @Schema(description = "약관 ID", example = "1")
    private Long agrmId;

    @Schema(description = "동의 여부", example = "true")
    private Boolean isAgreed;
}
