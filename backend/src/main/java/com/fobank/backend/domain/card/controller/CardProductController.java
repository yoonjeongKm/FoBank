package com.fobank.backend.domain.card.controller;

import com.fobank.backend.domain.card.dto.CardProductCreateRequestDTO;
import com.fobank.backend.domain.card.dto.CardProductCreateResponseDTO;
import com.fobank.backend.domain.card.service.CardProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/cardProducts")
@RequiredArgsConstructor
public class CardProductController {

    private final CardProductService cardProductService;

    @PostMapping("/admin")
    public ResponseEntity<CardProductCreateResponseDTO> createCardProduct(
            @Valid @RequestBody CardProductCreateRequestDTO dto) {
        return ResponseEntity.ok(cardProductService.createCardProduct(dto));
    }
}
