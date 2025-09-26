package com.fobank.backend.domain.usercard.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import lombok.*;

import java.time.LocalDateTime;
import java.util.List;

@Getter @Setter @Builder
@AllArgsConstructor @NoArgsConstructor
public class CardTransactionListResponseDTO {
    private int page;
    private int size;
    private long total;
    private String startDate;
    private String endDate;
    private String totalCardTxntBalance;
    private List<CardTransactionSimpleDTO> cardTxntList;

    @Getter @Setter @Builder
    @AllArgsConstructor @NoArgsConstructor
    public static class CardTransactionSimpleDTO {
        private String cardTxntUniqueNo;
        private String cardTxntBalance;

        @JsonFormat(pattern = "yyyy-MM-dd HH:mm:ss")
        private LocalDateTime cardTxntCreatedAt;

        private String ctgNmEn;
        private String mchtNm;
        private String mchtNmEn;
    }
}
