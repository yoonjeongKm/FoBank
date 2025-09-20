package com.fobank.backend.domain.user.repository;

import com.fobank.backend.domain.user.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

/**
 * 사용자 데이터 접근 인터페이스
 */
@Repository
public interface UserRepository extends JpaRepository<User, Long> {

    /**
     * 이메일 존재 여부 확인
     * @param email 확인할 이메일
     * @return 존재하면 true, 없으면 false
     * */
    boolean existsByEmail(String email);

    /**
     * 전화번호 존재 여부 확인
     * @param phoneNo 확인할 전화번호
     * @return 존재하면 true, 없으면 false
     */
    boolean existsByPhoneNo(String phoneNo);

    /**
     * 전화번호로 사용자 정보를 조회합니다.
     * @param phoneNo 조회할 사용자 전화번호
     * @return Optional<User> - 조회된 유저 객체 (없으면 Optional.empty 반환)
     */
    Optional<User> findByPhoneNo(String phoneNo);
}
