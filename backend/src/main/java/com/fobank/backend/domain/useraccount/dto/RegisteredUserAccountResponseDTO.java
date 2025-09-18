package com.fobank.backend.domain.useraccount.dto;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.Setter;

/**
 * 사용자 계좌 등록 응답 DTO
 */
@Getter
@Setter
@AllArgsConstructor
public class RegisteredUserAccountResponseDTO {

    /** 등록된 사용자 계좌 개수 */
    private int registerUserAcctCnt;
}
