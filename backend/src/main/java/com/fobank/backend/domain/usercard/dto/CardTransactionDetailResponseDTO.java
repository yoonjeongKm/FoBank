package com.fobank.backend.domain.usercard.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class CardTransactionDetailResponseDTO {
    private String cardTxntUniqueNo;
    private String cardTxntBalance;
    private Boolean cardTxntStatus;
    private Boolean cardBillStatementsStatus;

    @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
    private LocalDateTime cardTxntCreatedAt;

    private String ctgNmEn;
    private String mchtNm;
    private String mchtNmEn;
}
