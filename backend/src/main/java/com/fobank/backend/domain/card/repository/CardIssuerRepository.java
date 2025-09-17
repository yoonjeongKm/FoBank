package com.fobank.backend.domain.card.repository;

import com.fobank.backend.domain.card.entity.CardIssuer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface CardIssuerRepository extends JpaRepository<CardIssuer, Long> {
}
