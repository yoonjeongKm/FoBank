package com.fobank.backend.domain.notice.dto;

import lombok.*;

import java.util.List;

/**
 * 공지 목록 응답 DTO
 */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class NoticeListResponseDTO {

    /** 요청한 페이지 */
    private int page;

    /** 페이지 내 컨텐츠 개수 */
    private int size;

    /** 총 컨텐츠 개수 */
    private int total;
    private List<NoticeListItemDTO> items;
}
