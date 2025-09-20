package com.fobank.backend.domain.cardproduct.dto;

import lombok.*;

import java.util.List;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CardProductListResponseDTO {

    private int page;
    private int size;
    private long total;
    private List<CardProductListItemDTO> cardPrdList;
}
