package com.fobank.backend.domain.agreement.repository;

import com.fobank.backend.domain.agreement.entity.Agreement;
import com.fobank.backend.domain.agreement.entity.UserAgreement;
import com.fobank.backend.domain.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;

public interface UserAgreementRepository  extends JpaRepository<UserAgreement, Long> {

    // 특정 유저의 전체 약관 동의 목록 조회
    //List<UserAgreement> findByUser(User user);

    // 특정 유저가 특정 약관에 대해 동의한 내역 조회
    Optional<UserAgreement> findByUserAndAgreement(User user, Agreement agreement);

}
