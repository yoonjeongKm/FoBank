package com.fobank.backend.domain.notice.entity;

import jakarta.persistence.*;
import lombok.*;
import java.time.*;

@Entity @Table(name = "notice_source",
        indexes = {@Index(name="ix_notice_date", columnList="notice_date")},
        uniqueConstraints = @UniqueConstraint(name="ux_article_key", columnNames="src_article_key"))
@Getter @Setter @NoArgsConstructor
public class NoticeSource {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long noticeSrcId;

    @Lob
    @Column(nullable = false)
    private String srcUrl;

    @Column(nullable = false, length = 128)
    private String srcArticleKey;

    @Column(nullable = false, length = 300)
    private String titleRaw;

    private LocalDateTime noticeDate;

    @Lob
    @Column(name = "content_html", columnDefinition = "MEDIUMTEXT")
    private String contentHtml;

    @Lob
    @Column(name = "content_text", columnDefinition = "MEDIUMTEXT")
    private String contentText;

    @Column(nullable = false, length = 64)
    private String contentHash;

    @Column(nullable = false)
    private LocalDateTime fetchedAt;

    @PrePersist void prePersist(){
        if(fetchedAt==null) fetchedAt = LocalDateTime.now();
    }
}
