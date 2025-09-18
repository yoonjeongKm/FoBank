package com.fobank.backend.domain.notice.dto;

import java.time.LocalDateTime;

public record NoticeListItemDto(
        Long noticeId, String title, String summary,
        Short ctgId, String ctgNm, LocalDateTime createdAt
) {}
