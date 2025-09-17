package com.fobank.backend.domain.card.service;

import com.fobank.backend.domain.card.dto.CardIssuerCreateRequestDTO;
import com.fobank.backend.domain.card.entity.CardIssuer;

public interface CardIssuerService {
    CardIssuer createCardIssuer(CardIssuerCreateRequestDTO dto);
}
