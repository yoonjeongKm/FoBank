package com.fobank.backend.domain.useraccount.dto;

import lombok.Builder;
import lombok.Getter;

import java.time.LocalDateTime;

/**
 * 계좌 연결 해제 응답 DTO
 */
@Getter
@Builder
public class DisconnectAccountResponseDTO {
    private String acctNo;              // 연결 해제된 계좌번호
    private String acctNick;            // 계좌 별칭
    private LocalDateTime disconnectedAt; // 연결 해제 시각
}