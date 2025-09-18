package com.fobank.backend.domain.cardproduct.service;

import com.fobank.backend.domain.cardproduct.dto.CardProductCreateRequestDTO;
import com.fobank.backend.domain.cardproduct.dto.CardProductCreateResponseDTO;
import com.fobank.backend.domain.cardissuer.entity.CardIssuer;
import com.fobank.backend.domain.cardproduct.entity.CardProduct;
import com.fobank.backend.domain.cardissuer.repository.CardIssuerRepository;
import com.fobank.backend.domain.cardproduct.repository.CardProductRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;

@Service
@RequiredArgsConstructor
public class CardProductServiceImpl implements CardProductService {

    private final CardProductRepository cardProductRepository;
    private final CardIssuerRepository cardIssuerRepository;

    @Transactional
    public CardProductCreateResponseDTO createCardProduct(CardProductCreateRequestDTO dto) {
        CardIssuer issuer = cardIssuerRepository.findById(dto.getCardIssuerId())
                .orElseThrow(() -> new IllegalArgumentException("CardIssuer not found: " + dto.getCardIssuerId()));

        CardProduct entity = new CardProduct();
        entity.setCardIssuer(issuer);
        entity.setCardUniqueNo(dto.getCardUniqueNo());
        entity.setCardPrdNm(dto.getCardPrdNm());
        entity.setCardPrdDscrpt(dto.getCardPrdDscrpt());
        entity.setBaselinePerformance(dto.getBaselinePerformance());
        entity.setCardPrdImgUrl(dto.getCardPrdImgUrl());
        entity.setCardPrdSize(dto.getCardPrdSize());
        entity.setCreatedAt(Instant.now());
        entity.setCreateAvail(dto.getCreateAvail() != null ? dto.getCreateAvail() : true);
        entity.setCardCreateUrl(dto.getCardCreateUrl());

        CardProduct saved = cardProductRepository.save(entity);

        return CardProductCreateResponseDTO.builder()
                .id(saved.getId())
                .cardUniqueNo(saved.getCardUniqueNo())
                .cardPrdNm(saved.getCardPrdNm())
                .build();
    }
}
