//package com.fobank.backend.domain.cardproduct.controller;
//
//import com.fobank.backend.common.response.ApiResponseDTO;
//import com.fobank.backend.common.response.SuccessCode;
//import com.fobank.backend.domain.cardproduct.dto.*;
//import com.fobank.backend.domain.cardproduct.service.CardProductService;
//import jakarta.validation.Valid;
//import lombok.RequiredArgsConstructor;
//import org.springframework.http.ResponseEntity;
//import org.springframework.web.bind.annotation.*;
//
//import java.math.BigDecimal;
//
//@RestController
//@RequestMapping("/api/cards/products")
//@RequiredArgsConstructor
//public class CardProductController {
//
//    private final CardProductService cardProductService;
//
//    @PostMapping
//    public ResponseEntity<ApiResponseDTO<CardProductCreateResponseDTO>> createCardProduct(
//            @Valid @RequestBody CardProductCreateRequestDTO request) {
//
//        CardProductCreateResponseDTO response = cardProductService.createCardProduct(request);
//
//        return ResponseEntity
//                .status(SuccessCode.CARD_PRODUCT_CREATED.getHttpStatus())
//                .body(ApiResponseDTO.success(SuccessCode.CARD_PRODUCT_CREATED, response));
//    }
//
//    @GetMapping
//    public ResponseEntity<ApiResponseDTO<CardProductListResponseDTO>> getCardProducts(
//            @RequestParam(required = false) String ctg,
//            @RequestParam(required = false) String baselinePerformance,
//            @RequestParam(required = false) String dscntRate,
//            @RequestParam(required = false) String cardIssuer,   // NmEn 기준으로 필터
//            @RequestParam(required = false) Integer page,
//            @RequestParam(required = false) Integer size
//    ) {
//        // 파라미터 파싱
//        Long baselineMin = null;
//        if (baselinePerformance != null && !baselinePerformance.isBlank()) {
//            baselineMin = Long.parseLong(baselinePerformance.trim());
//        }
//        BigDecimal rateMin = null;
//        if (dscntRate != null && !dscntRate.isBlank()) {
//            rateMin = new BigDecimal(dscntRate.trim());
//        }
//
//        // 검색 조건 DTO
//        CardProductSearchCriteria criteria = CardProductSearchCriteria.builder()
//                .ctg(ctg)
//                .baselinePerformanceMin(baselineMin)
//                .dscntRateMin(rateMin)
//                .cardIssuer(cardIssuer) // 영문명(NmEn) 기준
//                .build();
//
//        // 전체 조회 vs 페이징
//        CardProductListResponseDTO response;
//        if (page == null && size == null) {
//            response = cardProductService.searchAll(criteria);
//        } else {
//            int pageNo = (page == null || page < 0) ? 0 : page;
//            int sizeNo = (size == null || size <= 0) ? 10 : size;
//            response = cardProductService.searchPaged(criteria, pageNo, sizeNo);
//        }
//
//        return ResponseEntity
//                .status(SuccessCode.CARD_PRODUCT.getHttpStatus())
//                .body(ApiResponseDTO.success(SuccessCode.CARD_PRODUCT, response));
//    }
//
//    @GetMapping("/{cardUniqueNo}")
//    public ResponseEntity<ApiResponseDTO<CardProductDetailResponseDTO>> getCardProductsDetail(@PathVariable String cardUniqueNo){
//        CardProductDetailResponseDTO response = cardProductService.getCardProductDetail(cardUniqueNo);
//
//        return ResponseEntity
//                .status(SuccessCode.CARD_PRODUCT_DETAIL.getHttpStatus())
//                .body(ApiResponseDTO.success(SuccessCode.CARD_PRODUCT_DETAIL,response));
//    }
//}
package com.fobank.backend.domain.cardproduct.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.cardproduct.dto.*;
import com.fobank.backend.domain.cardproduct.service.CardProductService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;

@Tag(name = "Card Product", description = "카드 상품 관련 API")
@RestController
@RequestMapping("/api/cards/products")
@RequiredArgsConstructor
public class CardProductController {

    private final CardProductService cardProductService;

    @Operation(
            summary = "카드 상품 생성",
            description = "카드 상품을 생성합니다. SSAFY OpenAPI 연동 후 생성된 카드 상품 정보를 저장하고 반환합니다."
    )
    @PostMapping
    public ResponseEntity<ApiResponseDTO<CardProductCreateResponseDTO>> createCardProduct(
            @Parameter(
                    description = "카드 상품 생성 요청 바디",
                    required = true
            )
            @Valid @RequestBody CardProductCreateRequestDTO request) {

        CardProductCreateResponseDTO response = cardProductService.createCardProduct(request);

        return ResponseEntity
                .status(SuccessCode.CARD_PRODUCT_CREATED.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.CARD_PRODUCT_CREATED, response));
    }

    @Operation(
            summary = "카드 상품 목록 조회",
            description = "카드 상품 목록을 조회합니다. 카테고리(ctg), 기준실적 하한(baselinePerformance), 최소 할인율(dscntRate), 카드사 영문명(cardIssuer)로 필터링할 수 있습니다. " +
                    "page, size 둘 다 null이면 전체 목록을 반환합니다."
    )
    @GetMapping
    public ResponseEntity<ApiResponseDTO<CardProductListResponseDTO>> getCardProducts(
            @Parameter(
                    description = "혜택 카테고리 코드 또는 이름(프로젝트 기준 값). 공백/미지정 시 필터 미적용",
                    example = "General"
            )
            @RequestParam(required = false) String ctg,

            @Parameter(
                    description = "기준실적 하한(원). 숫자 문자열",
                    example = "10000",
                    schema = @Schema(minimum = "0")
            )
            @RequestParam(required = false) String baselinePerformance,

            @Parameter(
                    description = "최소 할인율(%) 하한. 숫자 문자열",
                    example = "10"
            )
            @RequestParam(required = false) String dscntRate,

            @Parameter(
                    description = "카드사 영문명(NmEn) 기준 필터",
                    example = "BC Card"
            )
            @RequestParam(required = false) String cardIssuer,

            @Parameter(
                    description = "페이지 번호(0부터 시작). null이면 0",
                    example = "0",
                    schema = @Schema(minimum = "0")
            )
            @RequestParam(required = false) Integer page,

            @Parameter(
                    description = "페이지 크기. null이면 10",
                    example = "10",
                    schema = @Schema(minimum = "1", maximum = "100")
            )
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

    @Operation(
            summary = "카드 상품 상세 조회",
            description = "카드 고유번호(cardUniqueNo)로 카드 상품 상세 정보를 조회합니다."
    )
    @GetMapping("/{cardUniqueNo}")
    public ResponseEntity<ApiResponseDTO<CardProductDetailResponseDTO>> getCardProductsDetail(
            @Parameter(
                    in = ParameterIn.PATH,
                    description = "카드 고유번호",
                    example = "1003-252d0f0d1ede4a9",
                    required = true
            )
            @PathVariable String cardUniqueNo) {

        CardProductDetailResponseDTO response = cardProductService.getCardProductDetail(cardUniqueNo);

        return ResponseEntity
                .status(SuccessCode.CARD_PRODUCT_DETAIL.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.CARD_PRODUCT_DETAIL, response));
    }
}
