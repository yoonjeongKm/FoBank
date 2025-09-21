package com.fobank.backend.domain.card.repository;

import com.fobank.backend.domain.card.entity.UserCard;
import com.fobank.backend.domain.cardproduct.entity.CardProduct;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.repository.query.Param;

import java.util.Optional;


public interface CardRepository extends JpaRepository<UserCard, Long> {
    Optional<UserCard> findByCardNo(String cardNo);

}
