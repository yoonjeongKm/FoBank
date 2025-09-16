package com.fobank.backend.domain.card.repoeitory;


import com.fobank.backend.domain.card.entity.CardProduct;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CardProductRepository extends JpaRepository<CardProduct, Integer> {

}
