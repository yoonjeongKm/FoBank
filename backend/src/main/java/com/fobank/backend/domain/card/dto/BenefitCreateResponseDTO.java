package com.fobank.backend.domain.card.dto;

import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

import java.math.BigDecimal;

@Getter
@Builder
@AllArgsConstructor
public class BenefitCreateResponseDTO {

    private Integer id;
    private String benefitDscrpt;
    private BigDecimal dscntRate;
}
