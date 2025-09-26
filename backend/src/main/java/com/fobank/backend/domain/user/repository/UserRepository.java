package com.fobank.backend.domain.user.repository;

import com.fobank.backend.domain.user.entity.User;
import io.lettuce.core.dynamic.annotation.Param;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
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

    /**
     * 이메일이 존재하는지 여부 확인 (자기 자신 제외)
     *
     * @param email  확인할 이메일
     * @param userId 제외할 사용자 ID
     * @return 중복 존재 여부
     */
    boolean existsByEmailAndUserIdNot(String email, Long userId);

    /**
     * 휴대폰 번호가 존재하는지 여부 확인 (자기 자신 제외)
     *
     * @param phoneNo 확인할 휴대폰 번호
     * @param userId  제외할 사용자 ID
     * @return 중복 존재 여부
     */
    boolean existsByPhoneNoAndUserIdNot(String phoneNo, Long userId);


    /**
     * 이메일 앞부분(@ 이전 문자열)으로 활성 사용자를 조회합니다.
     * @param emailPrefix 이메일 @ 앞부분 문자열
     * @return Optional<User> - 조회된 유저 객체 (없으면 Optional.empty 반환)
     */
    @Query("SELECT u FROM User u WHERE u.isActive = true AND SUBSTRING(u.email, 1, LOCATE('@', u.email) - 1) = :emailPrefix")
    Optional<User> findByEmailPrefix(@Param("emailPrefix") String emailPrefix);


}
