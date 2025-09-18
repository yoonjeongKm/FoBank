package com.fobank.backend.domain.user.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

/**
 * 관리자 계정 생성 요청 DTO*/
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class AdminSignupRequestDTO {

    private String tempKey;
    private String email;
    private String firstNm;
    private String lastNm;
    private String pinCode; // 관리자도 로그인용 PIN 필요

}
