package com.fobank.backend.domain.cardproduct.repository;

import com.fobank.backend.domain.cardproduct.entity.CardProduct;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CardProductRepository extends JpaRepository<CardProduct, Long> {
}
