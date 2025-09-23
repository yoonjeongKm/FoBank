package com.fobank.backend.domain.user.entity;

import jakarta.persistence.*;
import lombok.*;
import org.springframework.data.jpa.domain.support.AuditingEntityListener;

import java.time.LocalDateTime;

@Entity
@Table(name = "user_history")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
@EntityListeners(AuditingEntityListener.class) // JPA Auditing 사용 (생성/수정 시각 자동 처리 가능)
public class UserHistory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY) // AUTO_INCREMENT
    @Column(name = "history_id", nullable = false, updatable = false)
    private Long historyId;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "field_nm", length = 50, nullable = false)
    private String fieldNm;

    @Column(name = "old_value", length = 255)
    private String oldValue;

    @Column(name = "new_value", length = 255)
    private String newValue;

    @Column(name = "changed_by", length = 50, nullable = false)
    private String changedBy; // USER / ADMIN 구분

    @Column(name = "changed_at", nullable = false)
    private LocalDateTime changedAt;

}
