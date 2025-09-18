package com.fobank.backend.domain.accountproduct.repository;

import com.fobank.backend.domain.accountproduct.entity.AccountProduct;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

/**
 * 계좌 상품 Repository
 */
public interface AccountProductRepository extends JpaRepository<AccountProduct, Long> {
    /**
     * 은행 ID와 계좌 상품명(한글명)으로 계좌 상품을 조회합니다.
     *
     * @param bankId    은행 ID
     * @param acctPrdNm 계좌 상품명 (한글)
     * @return 해당 은행의 계좌 상품 (Optional)
     */
    Optional<AccountProduct> findByBank_idAndAcctPrdNm(Long bankId, String acctPrdNm);
}
