package com.fobank.backend.domain.card.service;

import com.fobank.backend.domain.card.dto.BenefitCreateRequestDTO;
import com.fobank.backend.domain.card.dto.BenefitCreateResponseDTO;

public interface BenefitService {
    BenefitCreateResponseDTO createBenefit(BenefitCreateRequestDTO requestDTO);
}
