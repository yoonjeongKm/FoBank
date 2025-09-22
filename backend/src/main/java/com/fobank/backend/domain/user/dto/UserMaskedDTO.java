package com.fobank.backend.domain.user.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.fobank.backend.domain.user.entity.User;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 마스킹된 사용자 정보 DTO
 * - PIN 인증 응답에서 개인정보 노출 방지를 위해 사용
 */
@Getter
@AllArgsConstructor
public class UserMaskedDTO {

    @Schema(description = "마스킹된 이메일", example = "us****@test.com")
    private String email;

    @Schema(description = "마스킹된 전화번호", example = "010-****-1234")
    private String phoneNo;

    @Schema(description = "사용자 전체 이름 (First + Middle + Last)", example = "길동 홍")
    private String fullNm;

    @Schema(description = "이름(First Name)", example = "길동")
    private String firstNm;

    @Schema(description = "중간 이름(Middle Name)", example = "영수")
    private String middleNm;

    @Schema(description = "성(Last Name)", example = "홍")
    private String lastNm;

    @Schema(description = "선호 서비스 언어 (ISO 코드)", example = "ko-KR")
    private String preferredLang;

    @Schema(description = "계정 활성 여부", example = "true")
    @JsonProperty("isActive")
    private Boolean isActive;

    @Schema(description = "익명화 여부(탈퇴 후 데이터 익명 처리)", example = "false")
    private Boolean anonymized;

    @Schema(description = "계정 잠금 여부 (PIN 5회 이상 오류 시 차단)", example = "false")
    @JsonProperty("isLocked")
    private Boolean isLocked;

    @Schema(description = "사용자의 주계좌 ID", example = "10001")
    private Long primaryAcctId;

    @Schema(description = "사용자의 주카드 ID", example = "20002")
    private Long primaryCardId;

    public static UserMaskedDTO from(User user) {
        return new UserMaskedDTO(
                maskEmail(user.getEmail()),
                maskPhone(user.getPhoneNo()),
                buildFullName(user),  // fullNm 직접 합침
                user.getFirstNm(),
                user.getMiddleNm(),
                user.getLastNm(),
                user.getPreferredLang(),
                user.getIsActive(),
                user.getAnonymized(),
                user.getIsLocked(),
                user.getPrimaryAcctId(),
                user.getPrimaryCardId()
        );
    }

    /** 이메일 마스킹 */
    private static String maskEmail(String email) {
        if (email == null || !email.contains("@")) return email;
        String[] parts = email.split("@");
        String namePart = parts[0];
        if (namePart.length() <= 2) {
            return namePart.charAt(0) + "****@" + parts[1];
        }
        return namePart.substring(0, 2) + "****@" + parts[1];
    }

    /** 전화번호 마스킹 */
    private static String maskPhone(String phone) {
        if (phone == null || phone.length() < 7) return phone;
        return phone.substring(0, 3) + "-****-" + phone.substring(phone.length() - 4);
    }

    /** fullName 직접 합치는 메서드 */
    private static String buildFullName(User user) {
        StringBuilder sb = new StringBuilder();
        if (user.getFirstNm() != null) sb.append(user.getFirstNm()).append(" ");
        if (user.getMiddleNm() != null) sb.append(user.getMiddleNm()).append(" ");
        if (user.getLastNm() != null) sb.append(user.getLastNm());
        return sb.toString().trim();
    }
}
