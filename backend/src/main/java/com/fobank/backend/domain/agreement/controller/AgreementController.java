package com.fobank.backend.domain.agreement.controller;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.agreement.dto.AgreementRequestDTO;
import com.fobank.backend.domain.agreement.dto.AgreementResponseDTO;
import com.fobank.backend.domain.agreement.dto.UserAgreementRequestDTO;
import com.fobank.backend.domain.agreement.dto.UserAgreementResponseDTO;
import com.fobank.backend.domain.agreement.service.AgreementService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@Tag(name = "Agreement", description = "약관 관리 API")
@RestController
@RequestMapping("/api/agreements")
@RequiredArgsConstructor
@Slf4j
public class AgreementController {

    private final AgreementService agreementService;

    /**
     * 1. 약관 목록 조회 (공용, 토큰 불필요)
     */
    @Operation(summary = "약관 목록 조회", description = "약관 타입(SERVICE, PRIVACY, MARKETING 등)에 따른 약관 목록을 조회합니다.(토큰 필요 없음)")
    @GetMapping("/search")
    public ApiResponseDTO<List<AgreementResponseDTO>> getAgreements(
            @Parameter(description = "조회할 약관 타입 (예: SERVICE, PRIVACY, MARKETING). 값이 없으면 전체 조회")
            @RequestParam(required = false) String type
    ) {
        List<AgreementResponseDTO> agreements = agreementService.getAgreements(type);
        return ApiResponseDTO.success(SuccessCode.AGREEMENT_FETCH_SUCCESS, agreements);
    }

    /**
     * 사용자 약관 동의 등록 (로그인 후만 가능)
     */
    @Operation(
            summary = "사용자 약관 동의 등록",
            description = "로그인된 사용자가 특정 약관에 동의 또는 거부합니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @PostMapping("/user")
    public ApiResponseDTO<UserAgreementResponseDTO> saveUserAgreement(
            @AuthenticationPrincipal UserDetails user,
            @RequestBody UserAgreementRequestDTO request
    ) {
        // 로그인 필수
        if (user == null) {
            throw new CustomException(ErrorCode.USER_NOT_AUTHENTICATED);
        }

        Long userId = Long.valueOf(user.getUsername());
        UserAgreementResponseDTO response = agreementService.saveUserAgreement(userId, request);
        return ApiResponseDTO.success(SuccessCode.USER_AGREEMENT_SAVE_SUCCESS, response);
    }

    /**
     * 3. 약관 내용 등록 (관리자용, 여러 개 가능)
     */
    @Operation(
            summary = "약관 내용 등록",
            description = "관리자가 여러 약관을 한 번에 등록합니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @PostMapping
    public ApiResponseDTO<List<AgreementResponseDTO>> createAgreements(
            @RequestBody List<AgreementRequestDTO> requests
    ) {
        List<AgreementResponseDTO> responses = requests.stream()
                .map(agreementService::createAgreement)
                .toList();

        return ApiResponseDTO.success(SuccessCode.AGREEMENT_CREATE_SUCCESS, responses);
    }

}