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
import io.swagger.v3.oas.annotations.*;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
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

    @Operation(
            summary = "계좌 상품 목록 조회(추천)",
            description = "사용자가 생성 가능한 계좌 상품 목록을 조회합니다.\n" +
                    "- 정렬: 기본 금리(basisInterRate) 내림차순\n" +
                    "- page: 페이지 번호 (1부터 시작, 기본값 1)\n" +
                    "- size: 페이지 크기 (기본값 10)\n" +
                    "- rate: 이율 인덱스 **연속 범위** (반드시 'n,m' 형식, 0≤n≤m≤4)\n" +
                    "  - 0: [0%, 1%)\n" +
                    "  - 1: [1%, 2%)\n" +
                    "  - 2: [2%, 3%)\n" +
                    "  - 3: 정확히 3.0%\n" +
                    "  - 4: 3.0% 초과\n" +
                    "\n" +
                    "규칙:\n" +
                    "- page 또는 size 중 하나라도 null이면 **전체 목록**을 반환합니다.\n" +
                    "- rate는 비워두면 필터 미적용입니다.\n" +
                    "- 잘못된 형식('1', '1,', ',3', '1,3,4', 공백 포함 등)이나 범위(-1,5, n>m)는 400 에러로 응답합니다.\n" +
                    "\n" +
                    "예시 요청:\n" +
                    "- 전체(필터 없음): `/api/account-products?page=1&size=10`\n" +
                    "- 3.0% 이상: `/api/account-products?page=1&size=10&rate=3,4`\n" +
                    "- 모든 구간(0~4): `/api/account-products?page=1&size=10&rate=0,4`"
    )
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