package com.fobank.backend.domain.transaction.entity;

import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.useraccount.entity.UserAccount;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.time.Instant;
import java.time.LocalDateTime;

/**
 * 계좌 거래 내역 Entity
 */
@Getter
@Setter
@Entity
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "account_transaction")
public class AccountTransaction {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "acct_txnt_id", nullable = false)
    private Long id;

    /** 계좌 ID */
    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "acct_id", nullable = false)
    private UserAccount userAccount;

    /** 사용자 ID */
    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /** 거래 유형 */
    @NotNull
    @Enumerated(EnumType.STRING)
    @Column(name = "acct_txnt_type", nullable = false)
    private TransactionType acctTxntType;

    /** 거래 금액 */
    @NotNull
    @Column(name = "acct_txnt_balance", nullable = false)
    private Long acctTxntBalance;

    /** 거래 고유번호 */
    @NotNull
    @Column(name = "acct_txnt_unique_no", nullable = false, unique = true)
    private Long acctTxntUniqueNo;

    /** 거래 발생일시 */
    @Builder.Default
    @NotNull
    @Column(name = "acct_txnt_created_at", nullable = false)
    private LocalDateTime acctTxntCreatedAt = LocalDateTime.now();

    /** 거래 메모 */
    @Column(name = "acct_txnt_memo", length = 255)
    private String acctTxntMemo;

    public enum TransactionType {
        DEPOSIT("입금"),
        WITHDRAWAL("출금"),
        DEPOSIT_TRANSFER("이체입금"),
        WITHDRAWAL_TRANSFER("이체출금");

        private final String description;

        TransactionType(String description) {
            this.description = description;
        }

        public String getDescription() {
            return description;
        }
    }
}