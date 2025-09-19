package com.fobank.backend.domain.auth.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * 클라이언트에서 인증 요청 시 전달하는 DTO
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class PhoneAuthRequestDTO {

    private String phoneNo; // 사용자 휴대폰 번호
    private String verificationCode; // 인증번호

}
