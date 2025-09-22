package com.fobank.backend.domain.user.dto;

import com.fobank.backend.domain.user.entity.User;
import lombok.AllArgsConstructor;
import lombok.Getter;

/**
 * 마스킹된 사용자 정보 DTO
 * - PIN 인증 응답에서 개인정보 노출 방지를 위해 사용
 */
@Getter
@AllArgsConstructor
public class UserMaskedDTO {
    private String email;
    private String phoneNo;
    private String fullNm;
    private String firstNm;       // 이름
    private String middleNm;      // 중간 이름
    private String lastNm;        // 성
    private String preferredLang; // 사용자가 선택한 서비스 언어 (ISO 코드: ko-KR, en-US 등)
    private Boolean isActive;     // 계정 활성 여부 (TRUE=정상, FALSE=탈퇴/차단)
    private Boolean anonymized;   // 익명화 여부(탈퇴 후 데이터 익명 처리)
    private Boolean isLocked;     // 계정 잠금 여부 (비밀번호 5회 이상 오류 시 차단)
    private Long primaryAcctId;   // 주계좌 id
    private Long primaryCardId;   // 주카드 id

    public static UserMaskedDTO from(User user) {
        return new UserMaskedDTO(
                maskEmail(user.getEmail()),
                maskPhone(user.getPhoneNo()),
                buildFullName(user),  // 여기서 fullNm 직접 합침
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
