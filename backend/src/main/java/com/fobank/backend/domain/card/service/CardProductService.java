package com.fobank.backend.domain.card.service;

import com.fobank.backend.domain.card.dto.CardProductCreateRequestDTO;
import com.fobank.backend.domain.card.dto.CardProductCreateResponseDTO;

public interface CardProductService {
    CardProductCreateResponseDTO createCardProduct(CardProductCreateRequestDTO dto);
}
