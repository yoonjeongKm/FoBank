package com.fobank.backend.domain.useraccount.repository;

import com.fobank.backend.domain.useraccount.entity.UserAccount;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

/**
 * 사용자 계좌 Repository
 */
public interface UserAccountRepository extends JpaRepository<UserAccount, Long> {

    /** 특정 유저의 모든 계좌 조회 */
    List<UserAccount> findByUser_UserId(Long userId);

    /** 특정 유저가 소유한 계좌(acctNo) 조회 */
    Optional<UserAccount> findByAcctNoAndUser_UserId(String acctNo, Long userId);

}
