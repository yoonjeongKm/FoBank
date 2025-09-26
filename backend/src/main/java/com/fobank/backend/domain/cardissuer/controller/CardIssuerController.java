package com.fobank.backend.domain.cardissuer.controller;

import com.fobank.backend.domain.cardissuer.dto.CardIssuerCreateRequestDTO;
import com.fobank.backend.domain.cardissuer.entity.CardIssuer;
import com.fobank.backend.domain.cardissuer.service.CardIssuerService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "카드사", description = "카드사 정보 관리 API")
@RestController
@RequestMapping("/api/cardIssuers")
@RequiredArgsConstructor
public class CardIssuerController {

    private final CardIssuerService cardIssuerService;

    @Operation(
            summary = "카드사 등록",
            description = """
                    새로운 카드사를 등록합니다.  
                    관리자 권한이 필요합니다.
                    사용 X
                    """,
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @PostMapping("/admin")
    public ResponseEntity<CardIssuer> createCardIssuer(@RequestBody CardIssuerCreateRequestDTO dto) {
        CardIssuer saved = cardIssuerService.createCardIssuer(dto);
        return ResponseEntity.ok(saved);
    }
}
