package com.fobank.backend.domain.user.controller;

import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/user")
@RequiredArgsConstructor
public class UserController {


    //회원가입 시 레디스 전화번호 가져오는 거 참고
//    @PostMapping("/signup")
//    public ResponseEntity<String> signup(@RequestBody SignupRequest request) {
//        // 1. tempKey로 Redis 인증 정보 확인
//        var sessionOpt = phoneAuthService.getPhoneAuth(request.getTempKey());
//
//        if (sessionOpt.isEmpty() || !sessionOpt.get().isVerified()) {
//            return ResponseEntity.badRequest().body("휴대폰 인증이 필요합니다.");
//        }
//
//        // 2. 인증된 전화번호를 User 엔티티에 반영
//        String phoneNo = sessionOpt.get().getPhoneNo();
//        userService.createUser(request, phoneNo);
//
//        // 3. 회원가입 완료 후 Redis 데이터 삭제
//        phoneAuthService.deletePhoneAuth(request.getTempKey());
//
//        return ResponseEntity.ok("회원가입 완료");
//    }

}
