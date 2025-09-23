package com.fobank.backend.domain.cardissuer.service;

import com.fobank.backend.domain.cardissuer.dto.CardIssuerCreateRequestDTO;
import com.fobank.backend.domain.cardissuer.entity.CardIssuer;
import com.fobank.backend.domain.cardissuer.repository.CardIssuerRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.time.LocalDateTime;

@Service
@RequiredArgsConstructor
public class CardIssuerServiceImpl implements CardIssuerService {

    private final CardIssuerRepository cardIssuerRepository;

    @Transactional
    public CardIssuer createCardIssuer(CardIssuerCreateRequestDTO dto) {
        CardIssuer issuer = new CardIssuer();
        issuer.setCardIssuerCode(dto.getCardIssuerCode());
        issuer.setCardIssuerNm(dto.getCardIssuerNm());
        issuer.setCardIssuerLogoUrl(dto.getCardIssuerLogoUrl());
        issuer.setCardLogoFilesize(dto.getCardLogoFilesize());
        issuer.setCardIssuerNmEn(dto.getCardIssuerNmEn());
        issuer.setCardLogoCreatedAt(LocalDateTime.now());

        return cardIssuerRepository.save(issuer);
    }
}
