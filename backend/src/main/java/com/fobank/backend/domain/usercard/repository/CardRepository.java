package com.fobank.backend.domain.usercard.repository;

import com.fobank.backend.domain.usercard.entity.UserCard;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;


public interface CardRepository extends JpaRepository<UserCard, Long> {
    Optional<UserCard> findByCardNo(String cardNo);

}
