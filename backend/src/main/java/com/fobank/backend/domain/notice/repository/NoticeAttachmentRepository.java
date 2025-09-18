package com.fobank.backend.domain.notice.repository;

import com.fobank.backend.domain.notice.entity.NoticeAttachment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NoticeAttachmentRepository extends JpaRepository<NoticeAttachment, Long> {
    List<NoticeAttachment> findByNotice_NoticeIdOrderByAttchIdAsc(Long noticeId);
}