package com.fobank.backend.domain.notice.controller;

import com.fobank.backend.domain.notice.dto.*;
import com.fobank.backend.domain.notice.entity.*;
import com.fobank.backend.domain.notice.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.*;
import org.springframework.web.bind.annotation.*;

import java.util.stream.*;

@RestController
@RequestMapping("/api/notices")
@RequiredArgsConstructor
public class NoticePublicController {
    private final NoticeRepository noticeRepo;
    private final NoticeAttachmentRepository attRepo;

    @GetMapping
    public Page<NoticeListItemDto> list(
            @RequestParam(required = false) Short ctgId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {

        Pageable pageable = PageRequest.of(page, size);
        Page<Notice> p = (ctgId == null)
                ? noticeRepo.findAll(pageable)
                : noticeRepo.findByCategory_CtgIdOrderByNoticeCreatedAtDesc(ctgId, pageable);

        return p.map(n -> new NoticeListItemDto(
                n.getNoticeId(),
                n.getTitle(),
                n.getSmryText(),
                n.getCategory().getCtgId(),
                n.getCategory().getCtgNm(),
                n.getNoticeCreatedAt()
        ));
    }

    @GetMapping("/{id}")
    public NoticeDetailDto detail(@PathVariable Long id) {
        Notice n = noticeRepo.findWithAllByNoticeId(id)
                .orElseThrow(() -> new IllegalArgumentException("notice not found"));

        var atts = attRepo.findByNotice_NoticeIdOrderByAttchIdAsc(id).stream()
                .map(a -> new NoticeDetailDto.AttachmentDto(a.getAttchId(), a.getFileNm(), a.getUrl(), a.getFileExt()))
                .collect(Collectors.toList());

        return new NoticeDetailDto(
                n.getNoticeId(),
                n.getTitle(),
                n.getContentMd(),
                n.getCategory().getCtgNm(),
                n.getNoticeCreatedAt(),
                atts,
                n.getNoticeSource().getSrcUrl(),
                n.getNoticeSource().getTitleRaw(),
                n.getNoticeSource().getNoticeDate()
        );
    }
}
