package com.fobank.backend.domain.accountproduct.repository;

import com.fobank.backend.domain.accountproduct.entity.AccountProduct;
import org.jetbrains.annotations.NotNull;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

/**
 * 계좌 상품 Repository
 */
public interface AccountProductRepository extends JpaRepository<AccountProduct, Long>, JpaSpecificationExecutor<AccountProduct> {
    /**
     * 은행 ID와 계좌 상품명(한글명)으로 계좌 상품을 조회합니다.
     *
     * @param bankId    은행 ID
     * @param acctPrdNm 계좌 상품명 (한글)
     * @return 해당 은행의 계좌 상품 (Optional)
     */
    Optional<AccountProduct> findByBank_IdAndAcctPrdNm(Long bankId, String acctPrdNm);

    @NotNull
    @EntityGraph(attributePaths = {"bank"})
    Page<AccountProduct> findAll(Specification<AccountProduct> spec, @NotNull Pageable pageable);

    @NotNull
    @EntityGraph(attributePaths = {"bank"})
    List<AccountProduct> findAll(Specification<AccountProduct> spec, @NotNull Sort sort);

    @EntityGraph(attributePaths = {"bank"})
    Optional<AccountProduct> findByAcctPrdUniqueNo(String acctPrdUniqueNo);
}
