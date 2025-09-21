package com.fobank.backend.domain.usercard.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Getter;

import java.util.List;

@Getter
public class CardRegisterRequestDTO {

    private String primaryCardNo;

    @NotEmpty(message = "cardList는 비어 있을 수 없습니다.")
    @Valid
    private List<Item> cardList;

    @Getter
    public static class Item {
        @NotBlank
        private String cardNo;

        @NotBlank
        private String accNo;

        @NotNull
        private String wthdDate;

        @NotBlank
        @Size(max = 100)
        private String cardNick;

    }
}
