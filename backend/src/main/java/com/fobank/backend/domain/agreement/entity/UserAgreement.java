package com.fobank.backend.domain.agreement.entity;

import com.fobank.backend.domain.user.entity.User;
import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "user_agreement")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EntityListeners(AuditingEntityListener.class)
public class UserAgreement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "user_agrm_id")
    private Long userAgrmId;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", nullable = false)
    private User user; // User 참조

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "agrm_id", nullable = false)
    private Agreement agreement; // Agreement 참조

    @Column(name = "is_agreed", nullable = false)
    private Boolean isAgreed; // 동의 여부

    @Column(name = "agreed_at", nullable = false)
    private LocalDateTime agreedAt; // 동의 일자 (매번 갱신 가능)
}
