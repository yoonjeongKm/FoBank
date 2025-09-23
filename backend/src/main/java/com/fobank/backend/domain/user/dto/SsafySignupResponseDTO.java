package com.fobank.backend.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

/**
 * SSAFY OpenAPI 회원가입 응답 DTO
 */
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SsafySignupResponseDTO {

    @Schema(description = "사용자 ID (이메일)", example = "user@test.com")
    private String userId;

    @Schema(description = "사용자 이름 (이메일 @ 앞부분)", example = "user")
    private String userName;

    @Schema(description = "기관 코드", example = "00100")
    private String institutionCode;

    @Schema(description = "외부 사용자 키", example = "abc1234-xyz-98765")
    private String userKey;

    @Schema(description = "생성일 (ISO 8601 형식)", example = "2025-09-21T10:15:30")
    private String created;

    @Schema(description = "수정일 (ISO 8601 형식)", example = "2025-09-21T10:15:30")
    private String modified;
}
