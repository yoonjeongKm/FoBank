package com.fobank.backend.domain.useraccount.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * 계좌 별칭 수정 요청 DTO
 */
@Getter
@Setter
public class UpdateAcctNickRequestDTO {

    /** 계좌번호 */
    @NotBlank(message = "계좌번호는 필수입니다.")
    @Size(max = 60, message = "계좌번호는 60자를 초과할 수 없습니다.")
    private String acctNo;

    /** 계좌 별칭 */
    @Size(max = 100, message = "계좌 별칭은 100자를 초과할 수 없습니다.")
    private String acctNick;
}