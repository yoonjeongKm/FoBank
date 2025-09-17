package com.fobank.backend.domain.card.repository;

import com.fobank.backend.domain.card.entity.BenefitCategory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BenefitCategoryRepository extends JpaRepository<BenefitCategory, Integer> {
}
