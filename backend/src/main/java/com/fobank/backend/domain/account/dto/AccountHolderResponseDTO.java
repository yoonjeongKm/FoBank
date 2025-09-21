package com.fobank.backend.domain.account.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

/**
 * 계좌 예금주명 조회 응답 DTO
 */
@Getter
@Setter
@Builder
public class AccountHolderResponseDTO {

    /** 계좌번호 */
    private String acctNo;

    /** 은행 코드 */
    private String bankCode;

    /** 은행영문명 */
    private String bankNmEn;

    /** 예금주명 */
    private String acctHolder;
}