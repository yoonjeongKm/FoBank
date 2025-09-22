package com.fobank.backend.domain.notice.dto;

import lombok.*;

import java.time.LocalDateTime;

/**
 * 공지 목록 내 아이템 DTO
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NoticeListItemDTO {

    /** 공지 id */
    private Long noticeId;

    /** 제목 */
    private String title;

    /** 생성일시 */
    private LocalDateTime noticeCreatedAt;

    /** 요약 텍스트 */
    private String smryTxt;

    /** 카테고리 id */
    private int ctgId;

    /** 카테고리명 */
    private String ctgNm;
}
