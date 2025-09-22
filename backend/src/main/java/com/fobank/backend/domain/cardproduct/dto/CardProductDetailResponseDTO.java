package com.fobank.backend.domain.cardproduct.dto;
import lombok.Builder;
import lombok.Getter;

import java.util.List;

@Getter
@Builder
public class CardProductDetailResponseDTO {

    private String cardUniqueNo;
    private String cardPrdNmEn;
    private String cardPrdDscrpt;
    private String baselinePerformance;
    private String cardPrdImgUrl;
    private Boolean createAvail;
    private String cardCreateUrl;
    private List<BenefitDTO> benefit;
    private CardIssuerDTO cardIssuer;

    @Getter
    @Builder
    public static class BenefitDTO {
        private String benefitCtgId;
        private String benefitCtgNmEn;
//        private String benefitDscrpt;
        private String dscntRate;
    }

    @Getter
    @Builder
    public static class CardIssuerDTO {
        private String cardIssuerNmEn;
        private String cardIssuerLogoUrl;
    }
}
