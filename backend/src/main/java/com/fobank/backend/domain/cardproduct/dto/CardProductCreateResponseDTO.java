package com.fobank.backend.domain.cardproduct.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class CardProductCreateResponseDTO {
    private Long id;
    private String cardUniqueNo;
    private String cardPrdNm;
}
