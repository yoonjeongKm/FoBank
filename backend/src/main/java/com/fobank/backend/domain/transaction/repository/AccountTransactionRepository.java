package com.fobank.backend.domain.transaction.repository;

import com.fobank.backend.domain.transaction.entity.AccountTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * 계좌 거래 내역 Repository
 */
public interface AccountTransactionRepository extends JpaRepository<AccountTransaction, Long> {
    /**
     * 거래 고유번호로 계좌 거래 내역 조회
     *
     * @param acctTxntUniqueNo 거래 고유번호
     * @return AccountTransaction 엔티티
     */
    Optional<AccountTransaction> findByAcctTxntUniqueNo(Long acctTxntUniqueNo);
}