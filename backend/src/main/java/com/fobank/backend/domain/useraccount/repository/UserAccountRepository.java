package com.fobank.backend.domain.useraccount.repository;

import com.fobank.backend.domain.useraccount.entity.UserAccount;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * 사용자 계좌 Repository
 */
public interface UserAccountRepository extends JpaRepository<UserAccount, Long> {

    /** 특정 유저의 모든 계좌 조회 */
    List<UserAccount> findByUser_UserId(Long userId);

}
