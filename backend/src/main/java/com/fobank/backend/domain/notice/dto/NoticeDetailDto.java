package com.fobank.backend.domain.notice.dto;

import java.time.LocalDateTime;
import java.util.List;

public record NoticeDetailDto(
        Long noticeId, String title, String content, String category,
        LocalDateTime createdAt,
        List<AttachmentDto> attachments,
        String sourceUrl, String sourceTitle, LocalDateTime sourceDate
) {
    public record AttachmentDto(Long attchId, String fileNm, String url, String ext) {}
}
