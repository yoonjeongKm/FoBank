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

    // 카테고리명 부분일치(대소문자 무시)
    @EntityGraph(attributePaths = {"category"})
    Page<Notice> findByCategory_CtgNmContainingIgnoreCaseOrderByNoticeCreatedAtDesc(
            String ctgNm, org.springframework.data.domain.Pageable pageable);

    // 전체(필터 없음) 목록
    @EntityGraph(attributePaths = {"category"})
    Page<Notice> findAllByOrderByNoticeCreatedAtDesc(org.springframework.data.domain.Pageable pageable);

    @EntityGraph(attributePaths = {"category","noticeSource"})
    Optional<Notice> findWithAllByNoticeId(Long id);

    @EntityGraph(attributePaths = {"category"})
    List<Notice> findAllByOrderByNoticeCreatedAtDesc(org.springframework.data.domain.Sort sort);

    @EntityGraph(attributePaths = {"category"})
    List<Notice> findByCategory_CtgNmContainingIgnoreCaseOrderByNoticeCreatedAtDesc(
            String ctgNm, org.springframework.data.domain.Sort sort);
}



