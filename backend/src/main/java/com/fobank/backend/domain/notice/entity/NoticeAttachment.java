package com.fobank.backend.domain.notice.entity;

import jakarta.persistence.*;
import lombok.*;

@Entity @Table(name = "notice_attachment",
        indexes = @Index(name="ix_attch_notice", columnList="notice_id"))
@Getter @Setter @NoArgsConstructor
public class NoticeAttachment {
    @Id @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long attchId;

    @ManyToOne(optional = false, fetch = FetchType.LAZY)
    @JoinColumn(name="notice_id", foreignKey=@ForeignKey(name="fk_attch_notice"))
    private Notice notice;

    @Column(nullable = false, length = 200) private String fileNm;
    @Column(nullable = false, length = 500) private String url;
    @Column(length = 20) private String fileExt;
}
