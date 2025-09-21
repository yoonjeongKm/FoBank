package com.fobank.backend.domain.cardproduct.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.cardproduct.dto.*;
import com.fobank.backend.domain.cardproduct.service.CardProductService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@RestController
@RequestMapping("/api/cards/products")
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

    @GetMapping
    public ResponseEntity<ApiResponseDTO<CardProductListResponseDTO>> getCardProducts(
            @RequestParam(required = false) String ctg,
            @RequestParam(required = false) String baselinePerformance,
            @RequestParam(required = false) String dscntRate,
            @RequestParam(required = false) String cardIssuer,   // NmEn 기준으로 필터
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size
    ) {
        // 파라미터 파싱
        Long baselineMin = null;
        if (baselinePerformance != null && !baselinePerformance.isBlank()) {
            baselineMin = Long.parseLong(baselinePerformance.trim());
        }
        BigDecimal rateMin = null;
        if (dscntRate != null && !dscntRate.isBlank()) {
            rateMin = new BigDecimal(dscntRate.trim());
        }

        // 검색 조건 DTO
        CardProductSearchCriteria criteria = CardProductSearchCriteria.builder()
                .ctg(ctg)
                .baselinePerformanceMin(baselineMin)
                .dscntRateMin(rateMin)
                .cardIssuer(cardIssuer) // 영문명(NmEn) 기준
                .build();

        // 전체 조회 vs 페이징
        CardProductListResponseDTO response;
        if (page == null && size == null) {
            response = cardProductService.searchAll(criteria);
        } else {
            int pageNo = (page == null || page < 0) ? 0 : page;
            int sizeNo = (size == null || size <= 0) ? 10 : size;
            response = cardProductService.searchPaged(criteria, pageNo, sizeNo);
        }

        return ResponseEntity
                .status(SuccessCode.CARD_PRODUCT.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.CARD_PRODUCT, response));
    }

    @GetMapping("/{cardUniqueNo}")
    public ResponseEntity<ApiResponseDTO<CardProductDetailResponseDTO>> getCardProductsDetail(@PathVariable String cardUniqueNo){
        CardProductDetailResponseDTO response = cardProductService.getCardProductDetail(cardUniqueNo);

        return ResponseEntity
                .status(SuccessCode.CARD_PRODUCT_DETAIL.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.CARD_PRODUCT_DETAIL,response));
    }
}
