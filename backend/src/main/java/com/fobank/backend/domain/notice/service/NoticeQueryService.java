package com.fobank.backend.domain.notice.service;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.domain.notice.dto.NoticeAttachmentDTO;
import com.fobank.backend.domain.notice.dto.NoticeDetailResponseDTO;
import com.fobank.backend.domain.notice.dto.NoticeListItemDTO;
import com.fobank.backend.domain.notice.dto.NoticeListResponseDTO;
import com.fobank.backend.domain.notice.entity.Notice;
import com.fobank.backend.domain.notice.entity.NoticeAttachment;
import com.fobank.backend.domain.notice.repository.NoticeAttachmentRepository;
import com.fobank.backend.domain.notice.repository.NoticeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NoticeQueryService {

    private final NoticeRepository noticeRepository;
    private final NoticeAttachmentRepository noticeAttachmentRepository;

    // 전체 목록 조회
    public NoticeListResponseDTO getListOrSearch(Integer page, Integer size, Short ctgId, String keyword){
        boolean hasCtgId   = ctgId != null;
        boolean hasKeyword = keyword != null && !keyword.isBlank();

        // 정렬 기준: 생성일시 내림차순, 최신순
        Sort sort = Sort.by(Sort.Direction.DESC, "noticeCreatedAt");

        // page, size 둘 중 하나라도 null 이라면 전체 목록 반환
        // 1) 페이지 파라미터가 비어 있으면 전체 반환
        if (page == null || size == null) {
            List<Notice> list;
            if (hasKeyword) {
                list = hasCtgId
                        ? noticeRepository.searchByCategoryIdAndKeyword(ctgId, keyword, sort)
                        : noticeRepository.searchByKeyword(keyword, sort);
            } else {
                list = hasCtgId
                        ? noticeRepository.findByCategory_CtgIdOrderByNoticeCreatedAtDesc(ctgId, sort)
                        : noticeRepository.findAllByOrderByNoticeCreatedAtDesc(sort);
            }
            List<NoticeListItemDTO> items = list.stream().map(this::toItem).toList();
            return NoticeListResponseDTO.builder()
                    .page(1)
                    .size(items.size())
                    .total(items.size())
                    .items(items)
                    .build();
        }

        // 페이지네이션 처리
        int zeroBasedPage = Math.max(page - 1, 0);
        int pageSize = Math.max(size, 1);
        Pageable pageable = PageRequest.of(zeroBasedPage, pageSize, sort);

        Page<Notice> p;
        if (hasKeyword) {
            p = hasCtgId
                    ? noticeRepository.searchByCategoryIdAndKeyword(ctgId, keyword, pageable)
                    : noticeRepository.searchByKeyword(keyword, pageable);
        } else {
            p = hasCtgId
                    ? noticeRepository.findByCategory_CtgIdOrderByNoticeCreatedAtDesc(ctgId, pageable)
                    : noticeRepository.findAllByOrderByNoticeCreatedAtDesc(pageable);
        }

        List<NoticeListItemDTO> items = p.getContent().stream().map(this::toItem).toList();

        NoticeListResponseDTO dto = NoticeListResponseDTO.builder()
                .page(page)
                .size(items.size())
                .total((int) Math.min(p.getTotalElements(), Integer.MAX_VALUE))
                .items(items)
                .build();
        return dto;
    }

    @Transactional(readOnly = true)
    public NoticeDetailResponseDTO getDetail(Long noticeId) {
        Notice notice = noticeRepository.findWithAllByNoticeId(noticeId)
                .orElseThrow(() -> new CustomException(ErrorCode.NOTICE_NOT_FOUND));

        List<NoticeAttachment> attachments = noticeAttachmentRepository.findByNotice_NoticeIdOrderByAttchIdAsc(notice.getNoticeId());

        List<NoticeAttachmentDTO> attachmentDTOs = attachments.stream()
                .map(attachment -> NoticeAttachmentDTO.builder()
                        .attchId(attachment.getAttchId())
                        .fileNm(attachment.getFileNm())
                        .url(attachment.getUrl())
                        .fileExt(attachment.getFileExt())
                        .build())
                .toList();

        return NoticeDetailResponseDTO.builder()
                .noticeId(notice.getNoticeId())
                .ctgId(notice.getCategory().getCtgId() == null ? 0 : notice.getCategory().getCtgId().intValue())
                .ctgNm(notice.getCategory().getCtgNm())
                .title(notice.getTitle())
                .smryText(notice.getSmryText())
                .contentMd(notice.getContentMd())
                .noticeCreatedAt(notice.getNoticeCreatedAt())
                .srcUrl(notice.getNoticeSource() == null ? null : notice.getNoticeSource().getSrcUrl())
                .attchCnt(attachmentDTOs.size())
                .attchList(attachmentDTOs)
                .build();
    }

    private NoticeListItemDTO toItem(Notice n) {
        String smry = n.getSmryText();
        if (smry == null || smry.isBlank()) {
            smry = summarizeFromMd(n.getContentMd(), 140); // 최대 140자
        }

        return NoticeListItemDTO.builder()
                .noticeId(n.getNoticeId())
                .title(n.getTitle())
                .noticeCreatedAt(n.getNoticeCreatedAt())
                .smryTxt(smry)
                .ctgId(n.getCategory().getCtgId() == null ? 0 : n.getCategory().getCtgId().intValue())
                .ctgNm(n.getCategory().getCtgNm())
                .build();
    }

    private String summarizeFromMd(String md, int maxLength) {
        if (md == null) return null;
        // 아주 라이트한 마크다운 제거
        String text = md
                .replaceAll("```[\\s\\S]*?```", " ")      // 코드블록
                .replaceAll("`[^`]*`", " ")               // 인라인 코드
                .replaceAll("!?\\[[^\\]]*]\\([^)]*\\)", " ") // 링크/이미지
                .replaceAll("#+\\s*", "")                 // 헤더 태그
                .replaceAll("\\*\\*|__", "")              // 굵게
                .replaceAll("\\*|_", "")                  // 기울임
                .replaceAll(">\\s?", "")                  // 인용
                .replaceAll("\\s+", " ")                  // 공백 정리
                .trim();

        return text.length() <= maxLength ? text : text.substring(0, maxLength) + "...";
    }
}
