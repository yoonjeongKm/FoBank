package com.fobank.backend.domain.cardissuer.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Getter @Setter @Builder
@NoArgsConstructor @AllArgsConstructor
public class CardIssuerSimpleDTO {

    @Schema(description = "카드사 영문명", example = "samsung")
    private String cardIssuerNmEn;

    @Schema(description = "카드사 로고 URL", example = "https://www.~")
    private String cardIssuerLogoUrl;

}
