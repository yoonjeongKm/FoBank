package com.fobank.backend.domain.useraccount.entity;

import com.fobank.backend.domain.accountproduct.entity.AccountProduct;
import com.fobank.backend.domain.user.entity.User;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDateTime;

/**
 * 사용자 계좌 Entity
 */
@Getter
@Setter
@Entity
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "user_account")
public class UserAccount {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "acct_id", nullable = false)
    private Long id;

    /** 소유자 (User) */
    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    /** 계좌 상품 (AccountProduct) */
    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "acct_prd_id", nullable = false)
    private AccountProduct accountProduct;

    /** 계좌번호 */
    @NotNull
    @Column(name = "acct_no", nullable = false, length = 60, unique = true)
    private String acctNo;

    /** 계좌 별칭 (초기값: null, 사용자가 직접 설정) */
    @Column(name = "acct_nick", length = 100)
    private String acctNick;

    /** 계좌 개설일시 */
    @Builder.Default
    @Column(name = "acct_created_at", nullable = false, updatable = false)
    private LocalDateTime acctCreatedAt = LocalDateTime.now();

    /** 적용 금리 (개인별 우대금리) */
    @Column(name = "applied_inter_rate", precision = 5, scale = 3)
    private BigDecimal appliedInterRate;

    /** 계좌 연동 상태 */
    @Builder.Default
    @NotNull
    @Column(name = "acct_is_connected", nullable = false)
    private Boolean acctIsConnected = true;
}
