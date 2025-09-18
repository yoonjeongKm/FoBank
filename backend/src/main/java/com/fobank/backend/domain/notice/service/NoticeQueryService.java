package com.fobank.backend.domain.notice.service;

import com.fobank.backend.domain.notice.dto.NoticeListItemDTO;
import com.fobank.backend.domain.notice.dto.NoticeListResponseDTO;
import com.fobank.backend.domain.notice.entity.Notice;
import com.fobank.backend.domain.notice.repository.NoticeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NoticeQueryService {

    private final NoticeRepository noticeRepository;

    public NoticeListResponseDTO list(Integer page, Integer size, String filter){
        // 정렬 기준: 생성일시 내림차순, 최신순
        Sort sort = Sort.by(Sort.Direction.DESC, "noticeCreatedAt");

        // page, size 둘 중 하나라도 null 이라면 전체 목록 반환
        if(page == null || size == null){
            List<Notice> list = (filter == null || filter.isBlank()) ?
                    noticeRepository.findAllByOrderByNoticeCreatedAtDesc(sort) :
                    noticeRepository.findByCategory_CtgNmContainingIgnoreCaseOrderByNoticeCreatedAtDesc(filter, sort);

            List<NoticeListItemDTO> items = list.stream()
                    .map(n -> NoticeListItemDTO.builder()
                            .noticeId(n.getNoticeId())
                            .title(n.getTitle())
                            .noticeCreatedAt(n.getNoticeCreatedAt())
                            .ctgId(n.getCategory().getCtgId())
                            .ctgNm(n.getCategory().getCtgNm())
                            .build()
            ).toList();

            NoticeListResponseDTO response = NoticeListResponseDTO.builder()
                    .page(1)
                    .size(items.size())
                    .total(items.size())
                    .items(items)
                    .build();

            return response;
        }

        int zeroBasedPage = Math.max(page - 1, 0);
        int pageSize = Math.max(size, 1);
        Pageable pageable = PageRequest.of(zeroBasedPage, pageSize, sort);

        Page<Notice> pageResult = (filter == null || filter.isBlank()) ?
                noticeRepository.findAllByOrderByNoticeCreatedAtDesc(pageable) :
                noticeRepository.findByCategory_CtgNmContainingIgnoreCaseOrderByNoticeCreatedAtDesc(filter, pageable);

        List<NoticeListItemDTO> items = pageResult.getContent().stream()
                .map(n -> NoticeListItemDTO.builder()
                        .noticeId(n.getNoticeId())
                        .title(n.getTitle())
                        .noticeCreatedAt(n.getNoticeCreatedAt())
                        .ctgId(n.getCategory().getCtgId())
                        .ctgNm(n.getCategory().getCtgNm())
                        .build()
                ).toList();

        NoticeListResponseDTO response = NoticeListResponseDTO.builder()
                .page(page)
                .size(items.size())
                .total((int) Math.min(pageResult.getTotalElements(), Integer.MAX_VALUE))
                .items(items)
                .build();
        return response;
    }

    private NoticeListItemDTO toItem(Notice n){
        return NoticeListItemDTO.builder()
                .noticeId(n.getNoticeId())
                .title(n.getTitle())
                .noticeCreatedAt(n.getNoticeCreatedAt())
                .ctgId(n.getCategory().getCtgId())
                .ctgNm(n.getCategory().getCtgNm())
                .build();
    }
}
