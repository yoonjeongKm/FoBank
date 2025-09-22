package com.fobank.backend.domain.cardproduct.dto;

import lombok.*;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CardProductListItemDTO {
    private String cardUniqueNo;
    private String cardPrdNm;
    private String cardPrdDscrpt;
    private String baselinePerformance;
    private String cardPrdLogoUrl;
    private Boolean createAvailability;
    private String cardCreateUrl;
    private String cardIssuerNmEn;
}
