package com.fobank.backend.domain.user.dto;

import lombok.*;

/**
 * SSAFY OpenAPI 회원가입 응답 DTO
 */
@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class SsafySignupResponseDTO {

    /** 사용자 ID (이메일) */
    private String userId;

    /** 사용자 이름 (이메일 @ 앞부분) */
    private String userName;

    /** 기관 코드 ('00100' 고정) */
    private String institutionCode;

    /** 외부 사용자 키 */
    private String userKey;

    /** 생성일 */
    private String created;

    /** 수정일 */
    private String modified;

}
