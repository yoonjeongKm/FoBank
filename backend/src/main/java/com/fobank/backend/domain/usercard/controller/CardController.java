package com.fobank.backend.domain.usercard.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.useraccount.dto.AvailableUserAccountResponseDTO;
import com.fobank.backend.domain.usercard.dto.*;
import com.fobank.backend.domain.usercard.service.CardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.hibernate.validator.constraints.NotBlank;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

import static com.fobank.backend.common.response.SuccessCode.USER_CARD_PAYMENT_CREATED;

@Tag(name = "카드 관리", description = "카드 관련 API")
@RestController
@RequestMapping("/api/users/me/cards")
@RequiredArgsConstructor
public class CardController {
 final CardService cardService;

    @Operation(
            summary = "내 카드 상세 조회",
            description = """
            인증 사용자 소유의 단일 카드 상세를 조회합니다.
            - path의 {cardNo}는 원본 카드번호입니다.
            - 응답에는 카드 기본정보, 카드사 정보, 혜택 목록이 포함됩니다.
            """,
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @GetMapping("/{cardNo}")
    public ResponseEntity<ApiResponseDTO<CardDetailResponseDTO>> getMyCardDetail(
            @AuthenticationPrincipal UserDetails user,
            @Parameter(description = "카드 번호", required = true, example = "49581235412341234")
            @PathVariable @NotBlank String cardNo
    ) {

        Long userId = Long.valueOf(user.getUsername());

        CardDetailResponseDTO response = cardService.getCardDetail(userId, cardNo);
        return ResponseEntity.ok(ApiResponseDTO.success(SuccessCode.USER_CARD_DETAIL, response));
    }

    @Operation(
            summary = "보유/신청 가능 카드 목록(SSAFY 기준)",
            description = """
            SSAFY OpenAPI로부터 현재 사용자에게 '신청/보유 가능한 카드' 목록을 조회합니다.
            이미 내 계정에 등록된 카드번호는 제외하여 반환합니다.
            """,
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @GetMapping("/available")
    public ResponseEntity<ApiResponseDTO<List<AvailableUserCardResponseDTO>>> getAvailableCards(
            @AuthenticationPrincipal UserDetails user) {

        Long userId = Long.valueOf(user.getUsername());
        List<AvailableUserCardResponseDTO> response = cardService.getAvailableCards(userId);

        return ResponseEntity
                .status(SuccessCode.USER_CARD_AVAILABLE.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.USER_CARD_AVAILABLE, response));
    }

    @Operation(
            summary = "내 카드 생성",
            description = """
                    SSAFY OpenAPI를 호출해 사용자의 새 카드를 발급하고, 발급 결과를 반환합니다.
                    - `cardUniqueNo`: 카드 상품 고유번호 (예: 1007-a22b4dd1059741c)
                    - `wthdAcctNo`: 출금 계좌번호
                    - `wthdDate`: 출금일자(4자리 중 하루, 예: "4")
                    - `cardNick`: 카드 별칭
                    """,
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @PostMapping("/products")
    public ResponseEntity<ApiResponseDTO<CardCreateResponseDTO>> createMyCards(
            @AuthenticationPrincipal UserDetails user,
            @RequestBody CardCreateRequestDTO request
    ) {
        Long userId = Long.valueOf(user.getUsername());
        CardCreateResponseDTO data = cardService.createMyCards(userId, request);

        return ResponseEntity
                .status(SuccessCode.USER_CARD_CREATED.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.USER_CARD_CREATED, data));
    }


    @Operation(
            summary = "내 카드 등록",
            description = """
                    주 거래 카드번호(primaryCardNo)와 카드 목록(cardList)을 등록합니다.
                    cardList의 각 항목은 cardNo/accNo/wthdDate(4)/cardNick를 포함합니다.
                    primaryCardNo와 일치하는 cardNo가 주 카드로 저장됩니다.
                    """
    )
    @PostMapping
    public ResponseEntity<ApiResponseDTO<CardRegisterResponseDTO>> registerMyCards(
            @AuthenticationPrincipal UserDetails user,
            @Parameter(description = "내 카드 등록 요청 바디", required = true)
            @Valid @RequestBody CardRegisterRequestDTO request
    ) {
        Long userId = Long.valueOf(user.getUsername());
        CardRegisterResponseDTO data = cardService.registerMyCards(userId, request);
        return ResponseEntity
                .status(SuccessCode.USER_CARD_REGISTERED.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.USER_CARD_REGISTERED, data));
    }

    @Operation(
            summary = "내 카드 목록 조회",
            description = """
                내 카드 목록을 조회합니다. 
                ctg, baselinePerformance, dscntRate, cardIssuerNmEn로 필터링할 수 있으며, 
                page/size가 둘 다 null이면 전체를 반환합니다.
                """
    )
    @GetMapping
    public ResponseEntity<ApiResponseDTO<UserCardListResponseDTO>> getMyCards(
            @AuthenticationPrincipal UserDetails user,
            @Parameter(description = "혜택 카테고리", example = "General")
            @RequestParam(required = false) String ctg,
            @Parameter(description = "기준실적(원) 하한", example = "700000")
            @RequestParam(required = false) String baselinePerformance,
            @Parameter(description = "최소 할인률(%) 하한", example = "10.0")
            @RequestParam(required = false) String dscntRate,
            @Parameter(description = "카드사 영문명", example = "samsung")
            @RequestParam(required = false) String cardIssuerNmEn,
            @Parameter(description = "페이지 번호(0부터 시작)", example = "0")
            @RequestParam(required = false) Integer page,
            @Parameter(description = "페이지 크기", example = "20")
            @RequestParam(required = false) Integer size
    ) {
        Long userId = Long.valueOf(user.getUsername());

        // 파라미터 파싱
        Long baselineMin = null;
        if (baselinePerformance != null && !baselinePerformance.isBlank()) {
            baselineMin = Long.parseLong(baselinePerformance.trim());
        }
        java.math.BigDecimal rateMin = null;
        if (dscntRate != null && !dscntRate.isBlank()) {
            rateMin = new java.math.BigDecimal(dscntRate.trim());
        }

        // 검색 조건 DTO
        UserCardSearchCriteria criteria = UserCardSearchCriteria.builder()
                .ctg(ctg)
                .baselinePerformanceMin(baselineMin)
                .dscntRateMin(rateMin)
                .cardIssuerNmEn(cardIssuerNmEn)
                .build();

        UserCardListResponseDTO data;
        if (page == null && size == null) {
            data = cardService.sarchAll(userId, criteria);
        } else {
            int pageNo = (page == null || page < 0) ? 0 : page;
            int sizeNo = (size == null || size <= 0) ? 10 : size;
            data = cardService.searchPaged(userId, criteria, pageNo, sizeNo);
        }

        return ResponseEntity
                .status(SuccessCode.USER_CARD_LIST.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.USER_CARD_LIST, data));
    }

    @Operation(
            summary = "카드 결제",
            description = """
            요청 본문으로 카드번호, 가맹점ID, 거래금액, CVC를 받아 결제를 수행합니다.
            - cardNo: 결제할 카드 번호
            - mchtUniqueNo: 가맹점  고유번호  (예: "13453")
            - cardTxntBalance: 거래금액(문자열)
            - cvc: 카드 CVC
            응답에는 가맹점명, 거래일시 등의 정보가 포함됩니다.
            """,
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @PostMapping("/payments")
    public ResponseEntity<ApiResponseDTO<CardPaymentResponseDTO>> createPayments(
            @AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody CardPaymentRequestDTO request
    ) {
        Long userId = Long.valueOf(user.getUsername());
        CardPaymentResponseDTO data = cardService.createPayments(userId, request);


        return ResponseEntity
                .status(SuccessCode.USER_CARD_PAYMENT_CREATED.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.USER_CARD_PAYMENT_CREATED, data));
    }


    @Operation(
            summary = "내 카드 사용 내역 목록 조회",
            description = """
        인증 사용자의 카드번호(cardNo)에 대한 거래내역을 조회합니다.
        - path의 {cardNo}는 원본 카드번호입니다.
        - page/size 둘 다 미지정 시 전체 조회
        - startDate/endDate(YYYYMMDD)로 기간 필터 가능 (둘 중 하나만 줘도 동작)
        - 응답: page/size/total, 기간(startDate,endDate), 합계(totalCardTxntBalance), 거래 간단 목록
        """,
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @GetMapping("/{cardNo}/transactions")
    public ResponseEntity<ApiResponseDTO<CardTransactionListResponseDTO>> getMyCardTransactions(
            @AuthenticationPrincipal UserDetails user,
            @PathVariable String cardNo,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size,
            @Parameter(description = "조회 시작일(YYYYMMDD)", example = "20250901")
            @RequestParam(required = false) String startDate,
            @Parameter(description = "조회 종료일(YYYYMMDD, 당일 포함)", example = "20250915")
            @RequestParam(required = false) String endDate
    ) {
        Long userId = Long.valueOf(user.getUsername());

        CardTransactionListResponseDTO data;
        if (page == null && size == null) {
            data = cardService.getCardTransactionsAll(userId, cardNo, startDate, endDate);
        } else {
            int pageNo = (page == null || page < 0) ? 0 : page;
            int sizeNo = (size == null || size <= 0) ? 10 : size;
            data = cardService.getCardTransactionsPaged(userId, cardNo, pageNo, sizeNo, startDate, endDate);
        }

        return ResponseEntity
                .status(SuccessCode.USER_CARD_TXNT_LIST.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.USER_CARD_TXNT_LIST, data));
    }

    @Operation(
            summary = "내 카드 사용 내역 상세 조회",
            description = """
            인증 사용자의 카드번호(cardNo)와 거래고유번호(transactionUniqueNo)에 해당하는 거래 상세를 조회합니다.
            - path의 {cardNo}는 원본 카드번호입니다.
            - path의 {transactionUniqueNo}는 거래 고유번호입니다.
            """,
            security = { @SecurityRequirement(name = "bearerAuth") }
    )
    @GetMapping("/{cardNo}/transactions/{transactionUniqueNo}")
    public ResponseEntity<ApiResponseDTO<CardTransactionDetailResponseDTO>> getMyCardTransactionDetail(
            @AuthenticationPrincipal UserDetails user,
            @Parameter(description = "카드 번호", required = true, example = "49581235412341234")
            @PathVariable String cardNo,
            @Parameter(description = "거래 고유 번호", required = true, example = "33")
            @PathVariable String transactionUniqueNo
    ) {
        Long userId = Long.valueOf(user.getUsername());
        CardTransactionDetailResponseDTO data =
                cardService.getCardTransactionDetail(userId, cardNo, transactionUniqueNo);

        return ResponseEntity
                .status(SuccessCode.USER_CARD_TXNT_DETAIL.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.USER_CARD_TXNT_DETAIL, data));
    }


}
