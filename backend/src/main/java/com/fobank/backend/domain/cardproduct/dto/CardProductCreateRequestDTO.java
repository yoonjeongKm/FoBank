package com.fobank.backend.domain.cardproduct.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class CardProductCreateRequestDTO {

    @NotNull
    private Long cardIssuerId;

    @Size(max = 20)
    @NotNull
    private String cardUniqueNo;

    @Size(max = 50)
    @NotNull
    private String cardPrdNm;

    private String cardPrdDscrpt;

    private Long baselinePerformance;

    @Size(max = 500)
    private String cardPrdImgUrl;

    private Long cardPrdSize;

    private Boolean createAvail;

    @Size(max = 500)
    private String cardCreateUrl;
}
