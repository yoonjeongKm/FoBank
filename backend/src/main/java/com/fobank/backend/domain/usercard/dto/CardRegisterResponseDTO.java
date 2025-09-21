package com.fobank.backend.domain.usercard.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.Instant;
import java.util.List;

@Getter
@Builder
public class CardRegisterResponseDTO {
    private String primaryCardNo;
    private List<card> cardList;

    @Getter
    @Builder
    public static class card {
        private String cardNo;
        private Long accountId;
        private Long cardPrdId;
        private String wthdDate;     // "4"
        private String cardNick;
        private Boolean primary;
        private Instant cardCreatedAt;
    }
}
