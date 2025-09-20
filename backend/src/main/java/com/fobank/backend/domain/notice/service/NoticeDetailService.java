package com.fobank.backend.domain.notice.service;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.domain.notice.dto.NoticeAttachmentDTO;
import com.fobank.backend.domain.notice.dto.NoticeDetailResponseDTO;
import com.fobank.backend.domain.notice.entity.Notice;
import com.fobank.backend.domain.notice.entity.NoticeAttachment;
import com.fobank.backend.domain.notice.repository.NoticeAttachmentRepository;
import com.fobank.backend.domain.notice.repository.NoticeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class NoticeDetailService {

    private final NoticeRepository noticeRepository;
    private final NoticeAttachmentRepository noticeAttachmentRepository;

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

}
