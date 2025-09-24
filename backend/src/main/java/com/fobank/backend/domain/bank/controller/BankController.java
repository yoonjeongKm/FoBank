package com.fobank.backend.domain.bank.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.bank.dto.BankListItemDTO;
import com.fobank.backend.domain.bank.service.BankService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@Tag(name = "Bank", description = "은행 정보 API")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/banks")
public class BankController {
    private final BankService bankService;

    @Operation(
            summary = "은행 목록 조회",
            description = "모든 은행의 목록을 조회합니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @GetMapping
    public ResponseEntity<ApiResponseDTO<List<BankListItemDTO>>> getAllBanks(
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails user
    ) {
        List<BankListItemDTO> bankList = bankService.getAllBanks(Long.valueOf(user.getUsername()));
        ApiResponseDTO<List<BankListItemDTO>> body = ApiResponseDTO.success(SuccessCode.BANK_LIST_RETRIEVED, bankList);
        return ResponseEntity.status(body.httpStatus()).body(body);
    }
}
