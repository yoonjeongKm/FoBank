package com.fobank.backend.domain.card.dto;

import com.fasterxml.jackson.annotation.JsonFormat;
import jakarta.validation.Valid;
import jakarta.validation.constraints.*;
import lombok.Getter;

import java.time.LocalDate;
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
