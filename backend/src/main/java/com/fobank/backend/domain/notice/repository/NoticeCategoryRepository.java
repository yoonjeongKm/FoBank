// src/main/java/com/fobank/backend/domain/notice/repository/NoticeCategoryRepository.java
package com.fobank.backend.domain.notice.repository;

import com.fobank.backend.domain.notice.entity.NoticeCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface NoticeCategoryRepository extends JpaRepository<NoticeCategory, Short> {
    Optional<NoticeCategory> findByCtgNm(String ctgNm);
}
