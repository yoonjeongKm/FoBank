package com.fobank.backend.domain.usercard.repository;

import com.fobank.backend.domain.usercard.entity.CardTransaction;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface CardTransactionRepository extends JpaRepository<CardTransaction, Long> {
    Page<CardTransaction> findByCard_IdOrderByCardTxntCreatedAtDesc(Long cardId, Pageable pageable);

    Optional<CardTransaction> findByCard_User_UserIdAndCard_CardNoAndCardTxntUniqueNo(
            Long userId,
            String cardNo,
            Long cardTxntUniqueNo
    );
}