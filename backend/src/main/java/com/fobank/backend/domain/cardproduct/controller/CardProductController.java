package com.fobank.backend.domain.cardproduct.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.cardproduct.dto.CardProductCreateRequestDTO;
import com.fobank.backend.domain.cardproduct.dto.CardProductCreateResponseDTO;
import com.fobank.backend.domain.cardproduct.service.CardProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/card-products")
@RequiredArgsConstructor
public class CardProductController {

    private final CardProductService cardProductService;

    @PostMapping
    public ResponseEntity<ApiResponseDTO<CardProductCreateResponseDTO>> createCardProduct(
            @Valid @RequestBody CardProductCreateRequestDTO request) {

        CardProductCreateResponseDTO response = cardProductService.createCardProduct(request);

        return ResponseEntity
                .status(SuccessCode.CARD_PRODUCT_CREATED.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.CARD_PRODUCT_CREATED, response));
    }
}
