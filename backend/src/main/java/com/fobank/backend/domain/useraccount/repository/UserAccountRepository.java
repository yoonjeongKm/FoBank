package com.fobank.backend.domain.useraccount.repository;

import com.fobank.backend.domain.useraccount.entity.UserAccount;
import jakarta.persistence.QueryHint;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.jpa.repository.QueryHints;
import org.springframework.data.repository.query.Param;

import jakarta.persistence.LockModeType;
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

    /** 특정 유저가 소유한 계좌(acctNo) 조회 - 비관적 락 적용 (송금용) */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @QueryHints(@QueryHint(name="jakarta.persistence.lock.timeout", value="5000"))
    @Query("SELECT ua FROM UserAccount ua WHERE ua.acctNo = :acctNo AND ua.user.userId = :userId")
    Optional<UserAccount> findByAcctNoAndUser_UserIdWithLock(@Param("acctNo") String acctNo, @Param("userId") Long userId);

    /** 계좌번호로 계좌 조회 (모든 사용자 대상) - 입금자 확인용 */
    Optional<UserAccount> findByAcctNo(String acctNo);

    /** 연결된 특정 계좌 조회 */
    Optional<UserAccount> findByAcctNoAndUser_UserIdAndAcctIsConnected(String acctNo, Long userId, Boolean acctIsConnected);

    /** 연결된 계좌만 조회 */
    List<UserAccount> findByUser_UserIdAndAcctIsConnected(Long userId, Boolean acctIsConnected);
}