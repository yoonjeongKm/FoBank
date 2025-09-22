package com.fobank.backend.domain.useraccount.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

/**
 * 계좌 별칭 수정 응답 DTO
 */
@Getter
@Setter
@Builder
public class UpdateAcctNickResponseDTO {

    /** 계좌번호 */
    private String acctNo;

    /** 수정된 계좌 별칭 */
    private String acctNick;
}