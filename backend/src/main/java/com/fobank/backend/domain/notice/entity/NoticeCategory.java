// src/main/java/com/fobank/backend/domain/notice/entity/NoticeCategory.java
package com.fobank.backend.domain.notice.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "notice_category")
@Getter @Setter @NoArgsConstructor
public class NoticeCategory {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "ctg_id", columnDefinition = "TINYINT UNSIGNED")
    private Short ctgId;  // 자바 타입은 Short

    @Column(name = "ctg_nm", nullable = false, length = 50)
    private String ctgNm;
}
