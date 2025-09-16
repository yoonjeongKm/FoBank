package com.fobank.backend.domain.card.dto;

import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
public class BenefitCreateRequestDTO {

    @Size(max = 65535)
    private String benefitDscrpt;

    @NotNull
    @Digits(integer = 3, fraction = 2)
    @DecimalMin(value = "0.00")
    private BigDecimal dscntRate;

    @NotNull
    private Integer benefitCategoryId;

    @NotNull
    private Integer cardPrdId;
}
