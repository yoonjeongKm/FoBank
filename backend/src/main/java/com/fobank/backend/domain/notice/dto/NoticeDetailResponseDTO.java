package com.fobank.backend.domain.notice.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@Builder
public class NoticeDetailResponseDTO {
    private Long noticeId;

    private int ctgId;
    private String ctgNm;

    private String title;
    private String smryText;
    private String contentMd;

    private LocalDateTime noticeCreatedAt;
    private LocalDateTime noticeUpdatedAt;

    private String srcUrl;

    private int attchCnt;
    private List<NoticeAttachmentDTO> attchList;
}
