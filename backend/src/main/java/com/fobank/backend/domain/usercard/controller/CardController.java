package com.fobank.backend.domain.usercard.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.usercard.dto.CardCreateRequestDTO;
import com.fobank.backend.domain.usercard.dto.CardCreateResponseDTO;
import com.fobank.backend.domain.usercard.dto.CardRegisterRequestDTO;
import com.fobank.backend.domain.usercard.dto.CardRegisterResponseDTO;
import com.fobank.backend.domain.usercard.service.CardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Card", description = "카드 관련 API")
@RestController
@RequestMapping("/api/users/me/cards")
@RequiredArgsConstructor
public class CardController {
 final CardService cardService;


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
