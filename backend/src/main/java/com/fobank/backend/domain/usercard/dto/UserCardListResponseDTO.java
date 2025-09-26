package com.fobank.backend.domain.usercard.dto;



import lombok.*;

import java.util.List;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class UserCardListResponseDTO {
    private Integer page;      // 0-base
    private Integer size;
    private Long total;
    private List<Item> cardList;

    @Getter @Setter
    @NoArgsConstructor @AllArgsConstructor @Builder
    public static class Item {
        private Long cardId;
        private String cardNo;
        private String acctNo;
        private String wthdDate;
        private String cardNick;
        private String cvc;
        private String cardPrdImgUrl;
    }
}
