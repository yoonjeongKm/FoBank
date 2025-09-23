package com.fobank.backend.domain.accountproduct.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.accountproduct.dto.AccountProductCreateRequestDTO;
import com.fobank.backend.domain.accountproduct.dto.AccountProductCreateResponseDTO;
import com.fobank.backend.domain.accountproduct.dto.AccountProductListItemDTO;
import com.fobank.backend.domain.accountproduct.dto.AccountProductListResponseDTO;
import com.fobank.backend.domain.accountproduct.entity.AccountProduct;
import com.fobank.backend.domain.accountproduct.service.AccountProductService;
import com.fobank.backend.domain.bank.dto.BankListItemDTO;
import com.fobank.backend.domain.notice.dto.NoticeListResponseDTO;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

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
    public ResponseEntity<ApiResponseDTO<AccountProductCreateResponseDTO>> createAccountProduct(
            @Parameter(description = "계좌 상품 등록 요청 정보", required = true)
            @RequestBody AccountProductCreateRequestDTO request) {

        AccountProductCreateResponseDTO response = accountProductService.createAccountProduct(request);

        return ResponseEntity
                .status(SuccessCode.ACCOUNT_PRODUCT_CREATED.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.ACCOUNT_PRODUCT_CREATED, response));
    }

    @GetMapping
    public ResponseEntity<ApiResponseDTO<AccountProductListResponseDTO>> list(
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails user,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size,
            @RequestParam(required = false) String rate
    ){
        Long userId = Long.valueOf(user.getUsername());

        AccountProductListResponseDTO data = accountProductService.getAccountProductList(userId, page, size, rate);
        ApiResponseDTO<AccountProductListResponseDTO> body = ApiResponseDTO.success(SuccessCode.ACCOUNT_PRODUCT_LIST_RETRIEVED, data);
        return ResponseEntity.status(body.httpStatus()).body(body);
    }
}