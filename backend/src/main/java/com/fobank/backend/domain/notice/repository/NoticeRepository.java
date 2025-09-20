package com.fobank.backend.domain.notice.repository;

import com.fobank.backend.domain.notice.entity.*;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.*;

@Repository
public interface NoticeRepository extends JpaRepository<Notice, Long> {

    /* ===== 전체 목록 ===== */
    @EntityGraph(attributePaths = {"category"})
    Page<Notice> findAllByOrderByNoticeCreatedAtDesc(Pageable pageable);

    @EntityGraph(attributePaths = {"category"})
    List<Notice> findAllByOrderByNoticeCreatedAtDesc(Sort sort);

    /* ===== 카테고리 ID로 목록 ===== */
    @EntityGraph(attributePaths = {"category"})
    Page<Notice> findByCategory_CtgIdOrderByNoticeCreatedAtDesc(Short ctgId, Pageable pageable);

    @EntityGraph(attributePaths = {"category"})
    List<Notice> findByCategory_CtgIdOrderByNoticeCreatedAtDesc(Short ctgId, Sort sort);

    /* ===== 키워드 검색(전체) ===== */
    @EntityGraph(attributePaths = {"category"})
    @Query("""
           select n
           from Notice n
           where n.title like concat('%', :kw, '%')
              or n.contentMd like concat('%', :kw, '%')
           """)
    Page<Notice> searchByKeyword(@Param("kw") String keyword, Pageable pageable);

    @EntityGraph(attributePaths = {"category"})
    @Query("""
           select n
           from Notice n
           where n.title like concat('%', :kw, '%')
              or n.contentMd like concat('%', :kw, '%')
           """)
    List<Notice> searchByKeyword(@Param("kw") String keyword, Sort sort);

    /* ===== 카테고리 ID + 키워드 검색 ===== */
    @EntityGraph(attributePaths = {"category"})
    @Query("""
           select n
           from Notice n
             join n.category c
           where c.ctgId = :ctgId
             and ( n.title like concat('%', :kw, '%')
                   or n.contentMd like concat('%', :kw, '%') )
           """)
    Page<Notice> searchByCategoryIdAndKeyword(
            @Param("ctgId") Short ctgId,
            @Param("kw") String keyword,
            Pageable pageable);

    @EntityGraph(attributePaths = {"category"})
    @Query("""
           select n
           from Notice n
             join n.category c
           where c.ctgId = :ctgId
             and ( n.title like concat('%', :kw, '%')
                   or n.contentMd like concat('%', :kw, '%') )
           """)
    List<Notice> searchByCategoryIdAndKeyword(
            @Param("ctgId") Short ctgId,
            @Param("kw") String keyword,
            Sort sort);

    /* 상세 */
    @EntityGraph(attributePaths = {"category","noticeSource"})
    Optional<Notice> findWithAllByNoticeId(Long noticeId);
}



