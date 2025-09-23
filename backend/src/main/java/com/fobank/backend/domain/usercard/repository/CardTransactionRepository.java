package com.fobank.backend.domain.usercard.repository;

import com.fobank.backend.domain.usercard.entity.CardTransaction;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CardTransactionRepository extends JpaRepository<CardTransaction, Long> {
}