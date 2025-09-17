package com.fobank.backend.domain.accountproduct.repository;

import com.fobank.backend.domain.accountproduct.entity.AccountProduct;
import org.springframework.data.jpa.repository.JpaRepository;

/**
 * 계좌 상품 Repository
 */
public interface AccountProductRepository extends JpaRepository<AccountProduct, Long> {
}
