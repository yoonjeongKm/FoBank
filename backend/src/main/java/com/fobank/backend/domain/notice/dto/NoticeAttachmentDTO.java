package com.fobank.backend.domain.notice.dto;

import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
public class NoticeAttachmentDTO {
    private Long attchId;
    private String fileNm;
    private String url;
    private String fileExt;
}
