package com.fobank.backend.domain.cardissuer.controller;

import com.fobank.backend.domain.cardissuer.dto.CardIssuerCreateRequestDTO;
import com.fobank.backend.domain.cardissuer.entity.CardIssuer;
import com.fobank.backend.domain.cardissuer.service.CardIssuerService;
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
