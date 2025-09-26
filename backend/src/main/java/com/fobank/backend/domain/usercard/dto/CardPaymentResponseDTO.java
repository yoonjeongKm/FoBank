package com.fobank.backend.domain.usercard.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CardPaymentResponseDTO {

    @Schema(description = "카드번호", example = "49581235412341234")
    private String cardNo;

    @Schema(description = "가맹점명", example = "oo주유소")
    private String mchtNm;

    @Schema(description = "가맹점 영문명",example = "Hyundai Oilbank")
    private String mchtNmEn;

    @Schema(description = "거래금액", example = "70000")
    private String cardTxntBalance;

    @Schema(description = "거래일시", example = "2025-09-01 00:00:00")
    private String cardTxntCreatedAt;
}
