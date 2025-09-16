package com.fobank.backend.domain.card.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class BenefitCategoryCreateResponseDTO {

    private Integer id;
    private String benefitCtgNm;
}
