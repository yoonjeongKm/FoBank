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
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Card", description = "카드 관련 API")
@RestController
@RequestMapping("/api/users/me/cards")
@RequiredArgsConstructor
public class CardController {
 final CardService cardService;

    @GetMapping("/available")
    public ResponseEntity<ApiResponseDTO<List<AvailableUserCardResponseDTO>>> getAvailableCards(
            @AuthenticationPrincipal UserDetails user) {

        Long userId = Long.valueOf(user.getUsername());
        List<AvailableUserCardResponseDTO> response = cardService.getAvailableCards(userId);

        return ResponseEntity
                .status(SuccessCode.USER_ACCOUNT_AVAILABLE.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.USER_ACCOUNT_AVAILABLE, response));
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
}
