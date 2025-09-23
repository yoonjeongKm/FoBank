package com.fobank.backend.domain.cardproduct.dto;


import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Getter @Setter @Builder
@NoArgsConstructor @AllArgsConstructor
public class CardBenefitDTO {

    @Schema(description = "카드 혜택 카테고리 id", example = "CG-9ca85f66311a23d")
    private String benefitCtgId;

    @Schema(description = "카드 혜택 카테고리 영어 이름", example = "General")
    private String benefitCtgNmEn;


    @Schema(description = "할인율(%)", example = "20.0")
    private String dscntRate;
}
