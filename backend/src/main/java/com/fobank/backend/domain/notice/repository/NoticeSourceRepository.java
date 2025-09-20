package com.fobank.backend.domain.notice.repository;

import com.fobank.backend.domain.notice.entity.NoticeSource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface NoticeSourceRepository extends JpaRepository<NoticeSource, Long> {
    Optional<NoticeSource> findBySrcArticleKey(String key);
}
