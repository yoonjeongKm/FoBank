package com.fobank.backend.domain.qr.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.qr.dto.PaymentQrRequestDTO;
import com.fobank.backend.domain.qr.dto.PaymentQrResponseDTO;
import com.fobank.backend.domain.qr.service.QrService;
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
 * QR 코드 생성 관련 컨트롤러
 */
@Tag(name = "QR 코드", description = "결제용 QR 코드 생성 관련 API")
@RestController
@RequestMapping("/api/qr")
@RequiredArgsConstructor
public class QrController {

    private final QrService qrService;

    /**
     * 결제용 QR 코드 생성
     * 가맹점 정보와 거래 금액을 포함한 QR 코드를 생성합니다.
     *
     * @param request 가맹점 고유번호, 가맹점명, 거래금액을 포함한 요청 DTO
     * @param user Spring Security 인증 사용자 (JWT 기반)
     * @return Base64 인코딩된 QR 코드 이미지 응답 DTO
     */
    @Operation(
            summary = "결제용 QR 코드 생성",
            description = "가맹점 정보와 거래 금액을 포함한 결제용 QR 코드를 생성합니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @PostMapping("/payment")
    public ResponseEntity<ApiResponseDTO<PaymentQrResponseDTO>> generatePaymentQr(
            @Valid @RequestBody PaymentQrRequestDTO request,
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails user) {

        PaymentQrResponseDTO response = qrService.generatePaymentQr(request);

        return ResponseEntity
                .status(SuccessCode.QR_GENERATION_SUCCESS.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.QR_GENERATION_SUCCESS, response));
    }
}