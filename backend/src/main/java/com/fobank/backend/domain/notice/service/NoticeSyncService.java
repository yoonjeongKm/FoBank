package com.fobank.backend.domain.notice.service;

import com.fobank.backend.domain.notice.entity.*;
import com.fobank.backend.domain.notice.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NoticeSyncService {
    private final NoticeRepository noticeRepo;
    private final NoticeSourceRepository sourceRepo;
    private final NoticeCategoryRepository catRepo;
    private final NoticeAttachmentRepository attRepo;
    private final NoticeRenderService render;

    @Transactional
    public Long upsertNoticeFromSource(Long noticeSrcId) {
        NoticeSource src = sourceRepo.findById(noticeSrcId)
                .orElseThrow(() -> new IllegalArgumentException("source not found"));

        short ctgId = render.classify(src.getTitleRaw(), src.getContentText());
        NoticeCategory cat = catRepo.findById(ctgId)
                .orElseThrow(() -> new IllegalStateException("category seed missing: "+ctgId));

        String safeHtml = render.sanitizeHtml(src.getContentHtml());
        String smry = render.summarize(src.getContentText());

        Notice n = noticeRepo.findAll().stream()
                .filter(x -> x.getNoticeSource().getNoticeSrcId().equals(src.getNoticeSrcId()))
                .findFirst().orElse(null);

        if (n == null) {
            n = new Notice();
            n.setNoticeSource(src);
        }
        n.setCategory(cat);
        n.setTitle(src.getTitleRaw());
        n.setSmryText(smry);
        n.setContentMd(safeHtml);                             // 정제 HTML 저장
        n.setNoticeCreatedAt(src.getNoticeDate() != null ? src.getNoticeDate() : src.getFetchedAt());
        noticeRepo.save(n);

        // 첨부는 크롤러에서 따로 넣음
        return n.getNoticeId();
    }
}
