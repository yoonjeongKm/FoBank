package com.fobank.backend.domain.user.dto;

import com.fobank.backend.domain.agreement.dto.AgreementRequestDTO;
import com.fobank.backend.domain.user.entity.User;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;

/**
 * 회원가입 요청 DTO
 * - tempKey: 인증 성공 후 발급된 임시 키 (Redis에서 phoneNo 확인용)
 * - user: 회원 기본 정보 객체,약관 동의 내역
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SignupRequestDTO {

    private String tempKey; // Redis tempKey

    private String email;
    private String firstNm;
    private String middleNm;
    private String lastNm;
    private String nationality;
    private String arcNo; // 평문 (Service에서 암호화)
    private String arcSerialNo; // 평문 (Service에서 암호화)
    private String arcGender;
    private String arcVisaType;
    private LocalDate arcIssueDate;
    private LocalDate arcExpiryDate;
    private String arcIssuingAuth;
    private String pinCode; // 평문 (Service에서 해시화)
    private String preferredLang;
    private Long primaryAcctId;
    private Long primaryCardId;

    private List<AgreementRequestDTO> agreements; // 약관 동의 내역

}