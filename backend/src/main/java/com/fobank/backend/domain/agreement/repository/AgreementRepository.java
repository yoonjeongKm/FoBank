package com.fobank.backend.domain.agreement.repository;

import com.fobank.backend.domain.agreement.entity.Agreement;
import com.fobank.backend.domain.agreement.entity.AgrmType;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AgreementRepository extends JpaRepository<Agreement, Long> {

    /**
     * 특정 약관 타입별 전체 조회
     * 예: 서비스 이용약관(SERVICE), 개인정보(privacy), 마케팅(MARKETING)
     */
    List<Agreement> findByAgrmType(AgrmType agrmType);

    /**
     * 약관 코드로 조회
     * (예: "SERVICE_01", "PRIVACY_02")
     */
    Agreement findByAgrmCode(String agrmCode);

    /**
     * 필수 여부로 조회
     */
    List<Agreement> findByIsRequiredTrue();

    // agrmCode 중복 체크
    boolean existsByAgrmCode(String agrmCode);

}
