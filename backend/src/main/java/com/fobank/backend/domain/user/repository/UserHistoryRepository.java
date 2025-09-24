package com.fobank.backend.domain.user.repository;

import com.fobank.backend.domain.user.entity.UserHistory;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserHistoryRepository extends JpaRepository<UserHistory, Long> {
}
