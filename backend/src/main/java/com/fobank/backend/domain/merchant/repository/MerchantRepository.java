package com.fobank.backend.domain.merchant.repository;

import com.fobank.backend.domain.merchant.entity.Merchant;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface MerchantRepository extends JpaRepository<Merchant, Long> {
    boolean existsByCtg_IdAndMchtNm(Long ctgId, String mchtNm);

    Optional<Merchant> findByMchtUniqueNo(Long mchtUniqueNo);

}
