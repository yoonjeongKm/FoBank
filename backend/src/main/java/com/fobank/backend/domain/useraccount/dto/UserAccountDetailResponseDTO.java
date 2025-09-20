package com.fobank.backend.domain.useraccount.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDate;

/**
 * 계좌 상세 조회 응답 DTO
 */
@Getter
@Builder
public class UserAccountDetailResponseDTO {
    private String acctNo;           // 계좌번호
    private String bankNmEn;         // 은행명(영문)
    private String acctNick;         // 계좌 별칭
    private String acctPrdNmEn;      // 상품명(영문)
    private String acctBalance;      // 현재 잔액
    private String appliedInterRate; // 적용 금리
    private LocalDate createdAt;     // 계좌 개설일
}
