package com.fobank.backend.domain.auth.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.auth.dto.SmsSendRequestDTO;
import com.fobank.backend.domain.auth.dto.SmsVerifyRequestDTO;
import com.fobank.backend.domain.auth.dto.SmsVerifyResponseDTO;
import com.fobank.backend.domain.auth.service.PhoneAuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

/**
 * 핸드폰 인증 관련 API 컨트롤러
 * - 핸드폰 인증 API 성공 시 이 컨트롤러를 통해 Redis에 저장
 * - 회원가입 시점에 tempKey로 인증 결과 확인
 */
@Tag(name = "PhoneAuth", description = "핸드폰 인증 API")
@RestController
@RequestMapping("api/auth/otp")
@RequiredArgsConstructor
@Slf4j
public class PhoneAuthController {

    private final PhoneAuthService phoneAuthService;

    // 임시로 tempKey 발급 TODO : 핸드폰 인증 API 성공하면 지울거임
    @Operation(
            summary = "임시 휴대폰 인증 (Mock API)",
            description = "실제 휴대폰 인증 API 개발 전, 테스트용으로 임시 tempKey를 발급합니다. " +
                    "요청 시 phoneNo를 전달하면 Redis에 인증 성공 상태로 저장되며, " +
                    "응답으로 발급된 tempKey를 반환합니다."
    )
    @PostMapping("/mock-verify")
    public ResponseEntity<Map<String, String>> mockVerify(
            @Parameter(
                    description = "테스트용 휴대폰 번호",
                    example = "01012345678",
                    required = true
            )
            @RequestParam String phoneNo
    ) {
        String tempKey = phoneAuthService.savePhoneAuth(phoneNo, true);

        // 로그 추가 (phoneNo, tempKey 확인용)
        log.info("Mock Verify 요청: phoneNo={}, 발급된 tempKey={}", phoneNo, tempKey);

        return ResponseEntity.ok(Map.of("tempKey", tempKey));
    }

    @Operation(summary = "SMS 전송", description = "사용자 휴대폰 번호로 SMS 인증번호 전송")
    @PostMapping("/sms")
    public ResponseEntity<ApiResponseDTO<Void>> sendSms(@RequestBody SmsSendRequestDTO dto) {
        phoneAuthService.sendSms(dto.getPhoneNo());
        ApiResponseDTO<Void> body = ApiResponseDTO.success(SuccessCode.SMS_SENT);
        return ResponseEntity.status(body.httpStatus()).body(body);
    }

    @Operation(summary = "인증번호 검증", description = "사용자 휴대폰 번호와 인증번호로 휴대폰 인증 검증")
    @PostMapping("/sms/verify")
    public ResponseEntity<ApiResponseDTO<SmsVerifyResponseDTO>> verifySms(@RequestBody SmsVerifyRequestDTO dto){
        SmsVerifyResponseDTO responseDTO = phoneAuthService.verifySmsCode(dto.getPhoneNo(), dto.getVerificationCode());
        ApiResponseDTO<SmsVerifyResponseDTO> body = ApiResponseDTO.success(SuccessCode.SMS_VERIFIED, responseDTO);
        return ResponseEntity.status(body.httpStatus()).body(body);
    }

}
