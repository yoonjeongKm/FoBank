package com.fobank.backend.domain.notice.repository;

import com.fobank.backend.domain.notice.entity.*;
import org.springframework.data.domain.Page;
import org.springframework.data.jpa.repository.*;
import org.springframework.stereotype.Repository;
import java.util.*;

@Repository
public interface NoticeRepository extends JpaRepository<Notice, Long> {
    @EntityGraph(attributePaths = {"category"})
    Page<Notice> findByCategory_CtgIdOrderByNoticeCreatedAtDesc(
            Short ctgId, org.springframework.data.domain.Pageable pageable);

    @EntityGraph(attributePaths = {"category","noticeSource"})
    Optional<Notice> findWithAllByNoticeId(Long id);
}



