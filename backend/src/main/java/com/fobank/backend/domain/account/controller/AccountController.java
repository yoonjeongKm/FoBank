package com.fobank.backend.domain.account.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.account.dto.*;
import com.fobank.backend.domain.account.service.AccountService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

/**
 * 계좌 정보 조회 컨트롤러
 */
@RestController
@RequestMapping("/api/accounts")
@RequiredArgsConstructor
public class AccountController {

    private final AccountService accountService;

    /**
     * 계좌 예금주명 조회
     *
     * @param user JWT 인증을 통해 SecurityContext에서 주입된 사용자 정보
     * @param request 계좌 정보 요청 DTO
     * @return 계좌 예금주명 응답 DTO
     */
    @PostMapping("/holder")
    public ResponseEntity<ApiResponseDTO<AccountHolderResponseDTO>> getAccountHolder(
            @AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody AccountHolderRequestDTO request) {

        Long userId = Long.valueOf(user.getUsername());

        AccountHolderResponseDTO response = accountService.getAccountHolder(userId, request);

        return ResponseEntity
                .status(SuccessCode.ACCOUNT_HOLDER_INQUIRY_SUCCESS.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.ACCOUNT_HOLDER_INQUIRY_SUCCESS, response));
    }

    /**
     * 계좌 입금 (이용기관에서 수행)
     *
     * @param request 입금 요청 DTO
     * @return 입금 응답 DTO
     */
    @PostMapping("/deposit")
    public ResponseEntity<ApiResponseDTO<TransactionResponseDTO>> deposit(
            @Valid @RequestBody DepositRequestDTO request) {

        TransactionResponseDTO response = accountService.deposit(request);

        return ResponseEntity
                .status(SuccessCode.DEPOSIT_SUCCESS.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.DEPOSIT_SUCCESS, response));
    }

    /**
     * 계좌 출금 (이용기관에서 수행)
     *
     * @param request 출금 요청 DTO
     * @return 출금 응답 DTO
     */
    @PostMapping("/withdrawal")
    public ResponseEntity<ApiResponseDTO<TransactionResponseDTO>> withdrawal(
            @Valid @RequestBody WithdrawalRequestDTO request) {

        TransactionResponseDTO response = accountService.withdrawal(request);

        return ResponseEntity
                .status(SuccessCode.WITHDRAWAL_SUCCESS.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.WITHDRAWAL_SUCCESS, response));
    }
}