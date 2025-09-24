package com.fobank.backend.domain.agreement.dto;

import com.fobank.backend.domain.agreement.entity.Agreement;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

/**
 * 약관 목록 조회용 DTO
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class AgreementResponseDTO {

    @Schema(description = "약관 ID", example = "1")
    private Long agrmId;

    @Schema(description = "약관 코드", example = "COMMON_01")
    private String agrmCode;

    @Schema(description = "약관 타입", example = "SERVICE")
    private String agrmType;

    @Schema(description = "약관 내용")
    private String agrmContent;

    @Schema(description = "필수 여부", example = "true")
    private Boolean isRequired;

    public static AgreementResponseDTO from(Agreement agreement) {
        return AgreementResponseDTO.builder()
                .agrmId(agreement.getAgrmId())
                .agrmCode(agreement.getAgrmCode())
                .agrmContent(agreement.getAgrmContent())
                .agrmType(agreement.getAgrmType().name())
                .isRequired(agreement.getIsRequired())
                .build();
    }
}
