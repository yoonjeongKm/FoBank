package com.fobank.backend.domain.card.service;

import com.fobank.backend.domain.card.dto.BenefitCategoryCreateRequestDTO;
import com.fobank.backend.domain.card.dto.BenefitCategoryCreateResponseDTO;

public interface BenefitCategoryService {
    BenefitCategoryCreateResponseDTO createBenefitCategory(BenefitCategoryCreateRequestDTO requestDTO);
}
