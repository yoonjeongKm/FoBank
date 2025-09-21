package com.fobank.backend.domain.transaction.repository;

import com.fobank.backend.domain.transaction.entity.AccountTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * 계좌 거래 내역 Repository
 */
public interface AccountTransactionRepository extends JpaRepository<AccountTransaction, Long> {
}