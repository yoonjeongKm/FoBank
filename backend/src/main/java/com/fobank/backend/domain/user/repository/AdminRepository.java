package com.fobank.backend.domain.user.repository;

import com.fobank.backend.domain.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

/**
 * 관리자 데이터 접근*/
@Repository
public interface AdminRepository extends JpaRepository<User, Long> {
}
