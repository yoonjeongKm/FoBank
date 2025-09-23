package com.fobank.backend.domain.usercard.repository;

import com.fobank.backend.domain.usercard.entity.CardTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface CardTransactionRepository extends JpaRepository<CardTransaction, Long> {
    Page<CardTransaction> findByCard_IdOrderByCardTxntCreatedAtDesc(Long cardId, Pageable pageable);

}