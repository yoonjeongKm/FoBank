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
    private String fullName;

    public static UserMaskedDTO from(User user) {
        return new UserMaskedDTO(
                maskEmail(user.getEmail()),
                maskPhone(user.getPhoneNo()),
                user.getFullNm()
        );
    }

    private static String maskEmail(String email) {
        if (email == null || !email.contains("@")) return email;
        String[] parts = email.split("@");
        String namePart = parts[0];
        if (namePart.length() <= 2) {
            return namePart.charAt(0) + "****@" + parts[1];
        }
        return namePart.substring(0, 2) + "****@" + parts[1];
    }

    private static String maskPhone(String phone) {
        if (phone == null || phone.length() < 7) return phone;
        return phone.substring(0, 3) + "-****-" + phone.substring(phone.length() - 4);
    }
}