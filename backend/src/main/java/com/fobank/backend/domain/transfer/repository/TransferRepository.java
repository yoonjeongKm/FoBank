package com.fobank.backend.domain.transfer.repository;

import com.fobank.backend.domain.transfer.entity.Transfer;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

/**
 * Transfer Repository
 */
@Repository
public interface TransferRepository extends JpaRepository<Transfer, Long> {

    /**
     * 출금 거래 ID로 이체 정보 조회
     */
    Optional<Transfer> findByWithdrawalTransaction_Id(Long withdrawalTxntId);

    /**
     * 입금 거래 ID로 이체 정보 조회
     */
    Optional<Transfer> findByDepositTransaction_Id(Long depositTxntId);

    /**
     * 거래 고유번호로 이체 정보 조회 (출금 거래 기준)
     *
     * @param acctTxntUniqueNo 거래 고유번호
     * @return Transfer 엔티티
     */
    @Query("SELECT t FROM Transfer t " +
            "JOIN t.withdrawalTransaction wt " +
            "WHERE wt.acctTxntUniqueNo = :acctTxntUniqueNo")
    Optional<Transfer> findByWithdrawalTransactionUniqueNo(@Param("acctTxntUniqueNo") Long acctTxntUniqueNo);

    /**
     * 거래 고유번호로 이체 정보 조회 (입금 거래 기준)
     *
     * @param acctTxntUniqueNo 거래 고유번호
     * @return Transfer 엔티티
     */
    @Query("SELECT t FROM Transfer t " +
            "JOIN t.depositTransaction dt " +
            "WHERE dt.acctTxntUniqueNo = :acctTxntUniqueNo")
    Optional<Transfer> findByDepositTransactionUniqueNo(@Param("acctTxntUniqueNo") Long acctTxntUniqueNo);

    /**
     * 거래 고유번호로 이체 정보 조회 (출금 또는 입금 거래 기준)
     *
     * @param acctTxntUniqueNo 거래 고유번호
     * @return Transfer 엔티티
     */
    @Query("SELECT t FROM Transfer t " +
            "LEFT JOIN t.withdrawalTransaction wt " +
            "LEFT JOIN t.depositTransaction dt " +
            "WHERE wt.acctTxntUniqueNo = :acctTxntUniqueNo " +
            "OR dt.acctTxntUniqueNo = :acctTxntUniqueNo")
    Optional<Transfer> findByTransactionUniqueNo(@Param("acctTxntUniqueNo") Long acctTxntUniqueNo);

    /**
     * 송금 계좌번호로 이체 내역 조회
     *
     * @param withdrawalAccountNo 송금 계좌번호
     * @return Transfer 엔티티 리스트
     */
    List<Transfer> findByWithdrawalAcctNo(String withdrawalAccountNo);

    /**
     * 입금 계좌번호로 이체 내역 조회
     *
     * @param depositAccountNo 입금 계좌번호
     * @return Transfer 엔티티 리스트
     */
    List<Transfer> findByDepositAcctNo(String depositAccountNo);

    /**
     * 특정 기간 이체 내역 조회
     *
     * @param startDate 시작일
     * @param endDate 종료일
     * @return Transfer 엔티티 리스트
     */
    @Query("SELECT t FROM Transfer t " +
            "WHERE t.tnsfDatetime >= :startDate " +
            "AND t.tnsfDatetime <= :endDate " +
            "ORDER BY t.tnsfDatetime DESC")
    List<Transfer> findByDateRange(@Param("startDate") Instant startDate,
                                   @Param("endDate") Instant endDate);
}