package com.fobank.backend.domain.bank.repository;

import com.fobank.backend.domain.bank.entity.Bank;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.Optional;

/**
 * 은행 Repository
 */
public interface BankRepository extends JpaRepository<Bank, Long> {
    /**
     * 은행 코드로 은행 조회
     * @param bankCode 은행 코드
     * @return 은행 Entity
     */
    Optional<Bank> findByBankCode(String bankCode);

    List<Bank> findAllByOrderByBankCodeAsc();

    List<Bank> findByBankCodeIn(Collection<String> bankCodes);
}
