package com.fobank.backend.domain.user.dto;

import com.fobank.backend.domain.user.entity.User;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Schema(description = "사용자 기본 정보 응답 DTO")
public class UserInfoResponseDTO {

    @Schema(description = "사용자 이메일 (마스킹 처리 가능)", example = "u***@example.com")
    private String email;

    @Schema(description = "휴대폰 번호 (마스킹 처리 가능)", example = "010****5678")
    private String phoneNo;

    @Schema(description = "전체 이름", example = "John Kim")
    private String fullNm;

    @Schema(description = "이름 (First Name)", example = "John")
    private String firstNm;

    @Schema(description = "중간 이름 (Middle Name)", example = "Michael")
    private String middleNm;

    @Schema(description = "성 (Last Name)", example = "Kim")
    private String lastNm;

    @Schema(description = "선호 언어 (ISO 코드)", example = "en-US")
    private String preferredLang;

    @Schema(description = "계정 활성 여부", example = "true")
    private Boolean isActive;

    @Schema(description = "익명화 여부 (탈퇴 후 데이터 처리)", example = "false")
    private Boolean anonymized;

    @Schema(description = "계정 잠금 여부", example = "false")
    private Boolean isLocked;

    @Schema(description = "대표 계좌 ID", example = "12345")
    private Long primaryAcctId;

    @Schema(description = "대표 카드 ID", example = "67890")
    private Long primaryCardId;

    public static UserInfoResponseDTO from(User user) {
        return UserInfoResponseDTO.builder()
                .email(user.getEmail())
                .phoneNo(user.getPhoneNo())
                .fullNm(user.getFullNm())
                .firstNm(user.getFirstNm())
                .middleNm(user.getMiddleNm())
                .lastNm(user.getLastNm())
                .preferredLang(user.getPreferredLang())
                .isActive(user.getIsActive())
                .anonymized(user.getAnonymized())
                .isLocked(user.getIsLocked())
                .primaryAcctId(user.getPrimaryAcctId())
                .primaryCardId(user.getPrimaryCardId())
                .build();
    }
}
