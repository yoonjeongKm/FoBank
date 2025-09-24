package com.fobank.backend.domain.usercard.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter @Setter @NoArgsConstructor @AllArgsConstructor @Builder
public class CardPaymentRequestDTO {

    @Schema(description = "카드 번호", example = "49581235412341234", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank
    private String cardNo;

    @Schema(description = "가맹점 ID", example = "001", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank
    private String mchtUniqueNo;

    @Schema(description = "거래금액(문자열)", example = "70000", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank
    private String cardTxntBalance;

    @Schema(description = "CVC", example = "255", requiredMode = Schema.RequiredMode.REQUIRED)
    @NotBlank
    private String cvc;
}
