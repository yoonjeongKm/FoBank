package com.fobank.backend.domain.alienregistrationcard.repository;

import com.fobank.backend.domain.alienregistrationcard.entity.AlienRegistrationCard;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Optional;

public interface AlienRegistrationCardRepository extends JpaRepository<AlienRegistrationCard, Long> {
    Optional<AlienRegistrationCard> findByArcNo(byte[] arcNo);
}
