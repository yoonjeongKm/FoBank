package com.fobank.backend.domain.cardissuer.service;

import com.fobank.backend.domain.cardissuer.dto.CardIssuerCreateRequestDTO;
import com.fobank.backend.domain.cardissuer.entity.CardIssuer;

public interface CardIssuerService {
    CardIssuer createCardIssuer(CardIssuerCreateRequestDTO dto);
}
