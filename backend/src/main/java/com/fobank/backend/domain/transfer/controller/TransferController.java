package com.fobank.backend.domain.transfer.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.transfer.dto.TransferRequestDTO;
import com.fobank.backend.domain.transfer.dto.TransferResponseDTO;
import com.fobank.backend.domain.transfer.service.TransferService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

/**
 * 송금 관련 컨트롤러
 */
@RestController
@RequestMapping("/api/users/me/transfers")
@RequiredArgsConstructor
public class TransferController {

    private final TransferService transferService;

    /**
     * 송금 실행
     *
     * @param user JWT 인증을 통해 SecurityContext에서 주입된 사용자 정보
     * @param request 송금 요청 DTO
     * @return 송금 결과 응답 DTO
     */
    @PostMapping
    public ResponseEntity<ApiResponseDTO<TransferResponseDTO>> executeTransfer(
            @AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody TransferRequestDTO request) {

        // JWT에서 추출된 userId
        Long userId = Long.valueOf(user.getUsername());

        // 서비스 호출
        TransferResponseDTO response = transferService.executeTransfer(userId, request);

        // 성공 응답 반환
        return ResponseEntity
                .status(SuccessCode.TRANSFER_SUCCESS.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.TRANSFER_SUCCESS, response));
    }
}