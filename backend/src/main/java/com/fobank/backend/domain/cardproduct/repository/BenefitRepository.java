package com.fobank.backend.domain.cardproduct.repository;

import com.fobank.backend.domain.cardproduct.entity.Benefit;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface BenefitRepository extends JpaRepository<Benefit, Long> {

    List<Benefit> findByCardPrdId(Long cardPrdId);

}
