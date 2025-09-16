package com.fobank.backend.domain.card.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

@Getter
@Setter
@NoArgsConstructor
public class BenefitCategoryCreateRequestDTO {

    @NotNull
    @Size(max = 50)
    private String benefitCtgNm;
}
