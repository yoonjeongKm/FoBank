package com.fobank.backend.domain.agreement.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "agreement")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Agreement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "agrm_id")
    private Long agrmId;

    @Column(name = "agrm_content", nullable = false, columnDefinition = "TEXT")
    private String agrmContent; // 약관 내용

    @Column(name = "is_required", nullable = false)
    private Boolean isRequired; // 필수 여부

    @Column(name = "agrm_code", nullable = false, length = 20)
    private String agrmCode; // 약관 코드

    @Enumerated(EnumType.STRING) // Enum을 문자열로 매핑 (SERVICE, PRIVACY, MARKETING)
    @Column(name = "agrm_type", nullable = false, length = 20)
    private AgrmType agrmType; // 약관 타입

}
