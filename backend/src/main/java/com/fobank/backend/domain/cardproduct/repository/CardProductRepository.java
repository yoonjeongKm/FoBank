package com.fobank.backend.domain.cardproduct.repository;

import com.fobank.backend.domain.cardproduct.entity.CardProduct;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

public interface CardProductRepository
        extends JpaRepository<CardProduct, Long>,
        JpaSpecificationExecutor<CardProduct> {
}