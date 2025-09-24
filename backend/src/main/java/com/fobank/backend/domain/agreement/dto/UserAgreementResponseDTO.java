package com.fobank.backend.domain.agreement.dto;

import com.fobank.backend.domain.agreement.entity.UserAgreement;
import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.time.LocalDateTime;

/**
 * 사용자 약관 동의 응답 DTO
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UserAgreementResponseDTO {

    @Schema(description = "약관 ID", example = "1")
    private Long agrmId;

    @Schema(description = "동의 여부", example = "true")
    private Boolean isAgreed;

    @Schema(description = "동의 일자", example = "2025-09-24T12:34:56")
    private LocalDateTime agreedAt;

    public static UserAgreementResponseDTO from(UserAgreement ua) {
        return UserAgreementResponseDTO.builder()
                .agrmId(ua.getAgreement().getAgrmId())
                .isAgreed(ua.getIsAgreed())
                .agreedAt(ua.getAgreedAt())
                .build();
    }
}
