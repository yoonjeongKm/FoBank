package com.fobank.backend.domain.transfer.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.transfer.dto.TransferRequestDTO;
import com.fobank.backend.domain.transfer.dto.TransferResponseDTO;
import com.fobank.backend.domain.transfer.service.TransferService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import jakarta.validation.Valid;

/**
 * 송금 관련 컨트롤러
 */
@Tag(name = "송금", description = "송금 실행 관련 API")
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
    @Operation(
            summary = "송금 실행",
            description = "본인 계좌에서 타 계좌로 송금을 실행합니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @PostMapping
    public ResponseEntity<ApiResponseDTO<TransferResponseDTO>> executeTransfer(
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails user,
            @Parameter(description = "송금 요청 정보", required = true)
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