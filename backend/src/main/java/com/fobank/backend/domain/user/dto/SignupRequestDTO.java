package com.fobank.backend.domain.user.dto;

import com.fobank.backend.domain.agreement.dto.AgreementSignUpRequestDTO;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.time.LocalDate;
import java.util.List;

/**
 * 회원가입 요청 DTO
 * - tempKey: 인증 성공 후 발급된 임시 키 (Redis에서 phoneNo 확인용)
 * - user: 회원 기본 정보 객체, 약관 동의 내역 포함
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class SignupRequestDTO {

    @Schema(description = "휴대폰 인증 성공 후 발급된 임시 키 (Redis)", example = "abcd-efgh-1234")
    private String tempKey;

    @Schema(description = "사용자 이메일", example = "user@test.com")
    private String email;

    @Schema(description = "이름(First Name)", example = "길동")
    private String firstNm;

    @Schema(description = "미들 네임(없으면 null)", example = "Marie")
    private String middleNm;

    @Schema(description = "성(Last Name)", example = "홍")
    private String lastNm;

    @Schema(description = "국적 코드", example = "KOR")
    private String nationality;

    @Schema(description = "외국인 등록번호 (Service에서 암호화)", example = "A123456789")
    private String arcNo;

    @Schema(description = "외국인 등록증 일련번호 (Service에서 암호화)", example = "SN1234567")
    private String arcSerialNo;

    @Schema(description = "성별", example = "M")
    private String arcGender;

    @Schema(description = "비자 유형", example = "D-2")
    private String arcVisaType;

    @Schema(description = "등록증 발급일자", example = "2022-01-01")
    private LocalDate arcIssueDate;

    @Schema(description = "등록증 만료일자", example = "2027-01-01")
    private LocalDate arcExpiryDate;

    @Schema(description = "발급 기관", example = "Seoul Immigration Office")
    private String arcIssuingAuth;

    @Schema(description = "로그인용 PIN 코드 (6자리, Service에서 해시화)", example = "123456")
    private String pinCode;

    @Schema(description = "선호 언어", example = "ko-KR")
    private String preferredLang;

    @Schema(description = "대표 계좌 ID (nullable)", example = "10001")
    private Long primaryAcctId;

    @Schema(description = "대표 카드 ID (nullable)", example = "20001")
    private Long primaryCardId;

    @Schema(description = "약관 동의 내역 리스트")
    private List<AgreementSignUpRequestDTO> agreements;
}
