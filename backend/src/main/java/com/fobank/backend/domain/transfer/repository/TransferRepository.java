package com.fobank.backend.domain.transfer.repository;

import com.fobank.backend.domain.transfer.entity.Transfer;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * 이체 상세 정보 Repository
 */
public interface TransferRepository extends JpaRepository<Transfer, Long> {

    /** 출금 거래 ID로 이체 정보 조회 */
    Optional<Transfer> findByWithdrawalTransaction_Id(Long withdrawalTxntId);

    /** 입금 거래 ID로 이체 정보 조회 */
    Optional<Transfer> findByDepositTransaction_Id(Long depositTxntId);
}