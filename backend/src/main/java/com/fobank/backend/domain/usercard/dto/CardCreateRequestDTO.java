package com.fobank.backend.domain.usercard.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Getter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CardCreateRequestDTO {

    @NotBlank(message = "카드 고유번호는 필수 입력값입니다.")
    private String cardUniqueNo;

    @NotBlank(message = "출금 계좌번호는 필수 입력값입니다.")
    private String wthdAcctNo;

    @NotBlank(message = "출금일자는 필수 입력값입니다.")
    private String wthdDate;

    @NotBlank
    private String cardNick;

}