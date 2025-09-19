package com.fobank.backend.domain.auth.controller;

import com.fobank.backend.domain.auth.service.PhoneAuthService;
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
@RestController
@RequestMapping("api/auth/otp")
@RequiredArgsConstructor
@Slf4j
public class PhoneAuthController {

    private final PhoneAuthService phoneAuthService;

    //임시로 tempKey 발급 TODO : 핸드폰 인증 api 성공하면 지울거임
    @PostMapping("/mock-verify")
    public ResponseEntity<Map<String, String>> mockVerify(@RequestParam String phoneNo) {
        String tempKey = phoneAuthService.savePhoneAuth(phoneNo, true);

        // 로그 추가 (phoneNo, tempKey 확인용)
        log.info("Mock Verify 요청: phoneNo={}, 발급된 tempKey={}", phoneNo, tempKey);

        return ResponseEntity.ok(Map.of("tempKey", tempKey));
    }


}
