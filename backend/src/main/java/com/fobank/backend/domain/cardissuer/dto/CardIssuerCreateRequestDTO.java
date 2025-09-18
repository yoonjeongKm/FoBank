package com.fobank.backend.domain.cardissuer.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CardIssuerCreateRequestDTO {

    @Size(max = 30)
    @NotNull
    private String cardIssuerCode;

    @Size(max = 25)
    @NotNull
    private String cardIssuerNm;

    @Size(max = 500)
    @NotNull
    private String cardIssuerLogoUrl;

    private Long cardLogoFilesize;

    @Size(max = 50)
    private String cardIssuerNmEn;
}
