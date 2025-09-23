package com.fobank.backend.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UpdateUserRequestDTO {

    @Schema(description = "새로운 휴대폰 번호", example = "01098765432", nullable = true)
    private String phoneNo;

    @Schema(description = "이름", example = "John", nullable = true)
    private String firstNm;

    @Schema(description = "중간 이름", example = "Isabella", nullable = true)
    private String middleNm;

    @Schema(description = "성", example = "Lee", nullable = true)
    private String lastNm;

    @Schema(description = "새로운 이메일", example = "newuser@example.com", nullable = true)
    private String email;

    @Schema(description = "서비스 언어", example = "en-US", nullable = true)
    private String preferredLang;

    @Schema(description = "대표 계좌 ID", example = "1001", nullable = true)
    private Long primaryAcctId;

    @Schema(description = "대표 카드 ID", example = "2001", nullable = true)
    private Long primaryCardId;

}
