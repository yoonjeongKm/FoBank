package com.fobank.backend.domain.usercard.entity;

import com.fobank.backend.domain.cardproduct.entity.CardProduct;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.useraccount.entity.UserAccount;
import jakarta.persistence.*;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Entity
@Table(name = "user_card")
public class UserCard {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "card_id", nullable = false)
    private Long id;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "card_prd_id", nullable = false)
    private CardProduct cardPrd;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "acct_id", nullable = false)
    private UserAccount acct;

    @NotNull
    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @Size(max = 19)
    @NotNull
    @Column(name = "card_no", nullable = false, length = 19)
    private String cardNo;

    @NotNull
    @Column(name = "wthd_date", nullable = false)
    private String wthdDate;

    @Size(max = 100)
    @NotNull
    @Column(name = "card_nick", nullable = false, length = 100)
    private String cardNick;

    @Size(max = 3)
    @NotNull
    @Column(name = "cvc", nullable = false, length = 3)
    private String cvc;

    @CreationTimestamp
    @Column(name = "card_created_at", nullable = false, updatable = false)
    private LocalDateTime cardCreatedAt;

}