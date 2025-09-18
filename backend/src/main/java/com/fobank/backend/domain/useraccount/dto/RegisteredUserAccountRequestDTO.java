package com.fobank.backend.domain.useraccount.dto;

import lombok.Getter;
import lombok.Setter;

/**
 * 사용자 계좌 등록 요청 DTO
 * - SSAFY OpenAPI에서 계좌 목록을 불러와
 * - 우리 DB(user_account)에 없는 계좌를 등록합니다.
 */
@Getter
@Setter
public class RegisteredUserAccountRequestDTO {

    /** 사용자 ID (JWT 적용 전까지 임시 사용) */
    private Long userId;
}