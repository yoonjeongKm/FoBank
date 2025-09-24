package com.fobank.backend.domain.agreement.dto;

import com.fobank.backend.domain.agreement.entity.AgrmType;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

// AgreementRequestDTO.java (관리자 등록용)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AgreementRequestDTO {

    @Schema(description = "약관 코드 (식별용 고유 코드)", example = "TERMS_001", required = true)
    private String agrmCode;

    @Schema(description = "약관 내용 (상세 본문)", example = "본 서비스는 FoBank가 제공하는 금융 서비스에 관한 약관입니다.", required = true)
    private String agrmContent;

    @Schema(description = "약관 타입", example = "SERVICE", allowableValues = {"SERVICE", "PRIVACY", "MARKETING"}, required = true)
    private AgrmType agrmType;

    @Schema(description = "필수 여부 (true = 필수, false = 선택)", example = "true", required = true)
    private Boolean isRequired;
}