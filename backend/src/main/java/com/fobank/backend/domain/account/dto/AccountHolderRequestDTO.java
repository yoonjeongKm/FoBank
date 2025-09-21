package com.fobank.backend.domain.account.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Getter;
import lombok.Setter;

/**
 * 계좌 예금주명 조회 요청 DTO
 */
@Getter
@Setter
public class AccountHolderRequestDTO {

    /** 은행 코드 */
    @NotBlank(message = "은행 코드는 필수입니다.")
    @Size(max = 3, message = "은행 코드는 3자리입니다.")
    private String bankCode;

    /** 계좌번호 */
    @NotBlank(message = "계좌번호는 필수입니다.")
    @Size(max = 60, message = "계좌번호는 60자를 초과할 수 없습니다.")
    private String accountNo;
}