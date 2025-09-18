package com.fobank.backend.domain.cardproduct.service;

import com.fobank.backend.domain.cardproduct.dto.CardProductCreateRequestDTO;
import com.fobank.backend.domain.cardproduct.dto.CardProductCreateResponseDTO;

public interface CardProductService {
    CardProductCreateResponseDTO createCardProduct(CardProductCreateRequestDTO dto);
}
