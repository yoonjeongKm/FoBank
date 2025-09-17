package com.fobank.backend.domain.card.repository;


import com.fobank.backend.domain.card.entity.CardProduct;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CardProductRepository extends JpaRepository<CardProduct, Integer> {

}
