package com.fobank.backend.domain.usercard.dto;


import com.fobank.backend.domain.cardissuer.dto.CardIssuerSimpleDTO;
import com.fobank.backend.domain.cardproduct.dto.CardBenefitDTO;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.util.List;

@Getter @Setter @Builder
@NoArgsConstructor @AllArgsConstructor
public class CardDetailResponseDTO {

    @Schema(description = "카드 번호", example = "49581235412341234", requiredMode = Schema.RequiredMode.REQUIRED)
    private String cardNo;

    @Schema(description = "출금계좌 번호", example = "3838192833048", requiredMode = Schema.RequiredMode.REQUIRED)
    private String accNo;

    @Schema(description = "출금일", example = "2025-09-01", requiredMode = Schema.RequiredMode.REQUIRED)
    private String wthdDate; // 엔티티가 String이므로 동일 적용

    @Schema(description = "카드 별칭", example = "주유 전용카드", requiredMode = Schema.RequiredMode.REQUIRED)
    private String cardNick;

    @Schema(description = "cvc 코드", example = "245", requiredMode = Schema.RequiredMode.REQUIRED)
    private String cvc;

    @Schema(description = "카드상품 이미지 URL", example = "https://.../card.png")
    private String cardPrdImgUrl;

    @Schema(description = "카드 혜택 목록")
    private List<CardBenefitDTO> benefit;

    @Schema(description = "카드사 정보")
    private CardIssuerSimpleDTO cardIssuer;
}
