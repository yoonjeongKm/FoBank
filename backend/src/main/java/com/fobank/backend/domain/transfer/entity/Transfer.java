package com.fobank.backend.domain.transfer.entity;

import com.fobank.backend.domain.transaction.entity.AccountTransaction;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;

import java.time.Instant;
import java.time.LocalDateTime;

/**
 * 계좌 이체 상세 정보 Entity
 */
@Getter
@Setter
@Entity
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "transfer")
public class Transfer {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "tnsf_id", nullable = false)
    private Long id;

    /** 출금 거래 ID */
    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "withdrawal_txnt_id", nullable = false)
    private AccountTransaction withdrawalTransaction;

    /** 입금 거래 ID (입금자가 우리 시스템 사용자인 경우만) */
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "deposit_txnt_id")
    private AccountTransaction depositTransaction;

    /** 이체 금액 */
    @NotNull
    @Column(name = "tnsf_amount", nullable = false)
    private Long tnsfAmount;

    /** 입금 은행코드 */
    @NotNull
    @Size(max = 3)
    @Column(name = "deposit_bank_code", nullable = false, length = 3)
    private String depositBankCode;

    /** 입금 은행명(영문) */
    @NotNull
    @Size(max = 50)
    @Column(name = "deposit_bank_nm_en", nullable = false, length = 50)
    private String depositBankNmEn;

    /** 입금 계좌번호 */
    @NotNull
    @Size(max = 60)
    @Column(name = "deposit_acct_no", nullable = false, length = 60)
    private String depositAcctNo;

    /** 출금 은행코드 */
    @NotNull
    @Size(max = 3)
    @Column(name = "withdrawal_bank_code", nullable = false, length = 3)
    private String withdrawalBankCode;

    /** 출금 은행명(영문) */
    @NotNull
    @Size(max = 50)
    @Column(name = "withdrawal_bank_nm_en", nullable = false, length = 50)
    private String withdrawalBankNmEn;

    /** 출금 계좌번호 */
    @NotNull
    @Size(max = 60)
    @Column(name = "withdrawal_acct_no", nullable = false, length = 60)
    private String withdrawalAcctNo;

    /** 보낸 예금주명/표시명 */
    @NotNull
    @Size(max = 50)
    @Column(name = "tnsf_display_name", nullable = false, length = 50)
    private String tnsfDisplayName;

    /** 이체 일시 */
    @Builder.Default
    @NotNull
    @Column(name = "tnsf_datetime", nullable = false)
    private LocalDateTime tnsfDatetime = LocalDateTime.now();
}