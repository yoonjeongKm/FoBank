package com.fobank.backend.domain.notice.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.*;

@Entity @Table(name = "notice",
        indexes = @Index(name="ix_ctg_created", columnList="ctg_id, notice_created_at DESC"),
        uniqueConstraints = @UniqueConstraint(name="ux_notice_src", columnNames="notice_src_id"))
@Getter @Setter @NoArgsConstructor
public class Notice {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long noticeId;

    @ManyToOne(optional = false)
    @JoinColumn(name="notice_src_id", foreignKey=@ForeignKey(name="fk_notice_src"))
    private NoticeSource noticeSource;

    @ManyToOne(optional = false)
    @JoinColumn(name="ctg_id", foreignKey=@ForeignKey(name="fk_notice_ctg"))
    private NoticeCategory category;

    @Column(nullable = false, length = 300)
    private String title;

    @Lob
    private String smryText;

    @Lob @Column(name = "content_md", columnDefinition = "MEDIUMTEXT", nullable = false)
    private String contentMd;

    @Column(nullable = false)
    private LocalDateTime noticeCreatedAt;
}
