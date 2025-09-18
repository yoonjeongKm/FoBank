package com.fobank.backend.domain.agreement.repository;

import com.fobank.backend.domain.agreement.entity.Agreement;
import org.springframework.data.jpa.repository.JpaRepository;

public interface AgreementRepository extends JpaRepository<Agreement, Long> {
}
