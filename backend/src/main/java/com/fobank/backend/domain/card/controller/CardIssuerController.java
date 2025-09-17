package com.fobank.backend.domain.card.controller;

import com.fobank.backend.domain.card.dto.CardIssuerCreateRequestDTO;
import com.fobank.backend.domain.card.entity.CardIssuer;
import com.fobank.backend.domain.card.service.CardIssuerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cardIssuers")
@RequiredArgsConstructor
public class CardIssuerController {

    private final CardIssuerService cardIssuerService;

    @PostMapping("/admin")
    public ResponseEntity<CardIssuer> createCardIssuer(@RequestBody CardIssuerCreateRequestDTO dto) {
        CardIssuer saved = cardIssuerService.createCardIssuer(dto);
        return ResponseEntity.ok(saved);
    }
}
