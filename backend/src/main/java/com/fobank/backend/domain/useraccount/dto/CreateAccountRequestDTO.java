package com.fobank.backend.domain.useraccount.dto;

import lombok.Getter;
import lombok.Setter;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

/**
 * 계좌 생성 요청 DTO
 */
@Getter
@Setter
public class CreateAccountRequestDTO {

    @NotBlank(message = "계좌타입고유번호는 필수입니다.")
    @Size(max = 20, message = "계좌타입고유번호는 20자를 초과할 수 없습니다.")
    private String accountTypeUniqueNo;
}