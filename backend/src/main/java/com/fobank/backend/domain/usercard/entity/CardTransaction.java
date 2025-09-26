package com.fobank.backend.domain.usercard.entity;

import com.fobank.backend.domain.category.entity.Category;
import com.fobank.backend.domain.merchant.entity.Merchant;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import lombok.*;
import org.hibernate.annotations.ColumnDefault;
import org.hibernate.annotations.CreationTimestamp;

import java.time.Instant;
import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Table(name = "card_transaction")
public class CardTransaction {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "card_txnt_id", nullable = false)
    private Long id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "card_id", nullable = false)
    private UserCard card;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "ctg_id", nullable = false)
    private Category category;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "card_mcht_id", nullable = false)
    private Merchant merchant;

    @NotNull
    @Column(name = "card_txnt_unique_no", nullable = false)
    private Long cardTxntUniqueNo;

    @NotNull
    @Column(name = "card_txnt_balance", nullable = false)
    private Long cardTxntBalance;

    @NotNull
    @ColumnDefault("1")
    @Builder.Default
    @Column(name = "card_txnt_status", nullable = false)
    private Boolean cardTxntStatus = false;

    @NotNull
    @ColumnDefault("0")
    @Builder.Default
    @Column(name = "card_bill_statements_status", nullable = false)
    private Boolean cardBillStatementsStatus = false;

    @NotNull
    @CreationTimestamp
    @Column(name = "card_txnt_created_at", nullable = false, updatable = false)
    private LocalDateTime cardTxntCreatedAt;

}