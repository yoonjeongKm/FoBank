package com.fobank.backend.domain.accountproduct.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.accountproduct.dto.AccountProductCreateRequestDTO;
import com.fobank.backend.domain.accountproduct.dto.AccountProductResponseDTO;
import com.fobank.backend.domain.accountproduct.service.AccountProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

/**
 * 계좌 상품 관련 컨트롤러
 */
@Tag(name = "계좌 상품", description = "계좌 상품 등록 관련 API")
@RestController
@RequestMapping("/api/account-products")
@RequiredArgsConstructor
public class AccountProductController {

    private final AccountProductService accountProductService;

    /**
     * 계좌 상품 등록
     *
     * 싸피 OpenAPI 및 내부 DB에 계좌 상품을 등록합니다.
     *
     * @param request 계좌 상품 등록 요청 DTO
     * @return 계좌 상품 등록 응답 DTO
     */
    @Operation(
            summary = "계좌 상품 등록",
            description = "SSAFY OpenAPI 및 내부 DB에 계좌 상품을 등록합니다."
    )
    @PostMapping
    public ResponseEntity<ApiResponseDTO<AccountProductResponseDTO>> createAccountProduct(
            @Parameter(description = "계좌 상품 등록 요청 정보", required = true)
            @RequestBody AccountProductCreateRequestDTO request) {

        AccountProductResponseDTO response = accountProductService.createAccountProduct(request);

        return ResponseEntity
                .status(SuccessCode.ACCOUNT_PRODUCT_CREATED.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.ACCOUNT_PRODUCT_CREATED, response));
    }
}