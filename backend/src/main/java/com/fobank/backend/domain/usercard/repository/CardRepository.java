package com.fobank.backend.domain.usercard.repository;

import com.fobank.backend.domain.usercard.entity.UserCard;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;


public interface CardRepository extends JpaRepository<UserCard, Long>, JpaSpecificationExecutor<UserCard> {
    Optional<UserCard> findByCardNo(String cardNo);

    @Query("select uc.cardNo from UserCard uc where uc.user.userId = :userId")
    List<String> findCardNosByUserId(@Param("userId") Long userId);


    @Query("""
        select uc
        from UserCard uc
        join fetch uc.user u
        join fetch uc.acct a
        left join fetch uc.cardPrd cp
        left join fetch cp.cardIssuer ci
        where u.userId = :userId
          and uc.cardNo = :cardNo
        """)
    Optional<UserCard> findByUserIdAndCardNoWithProductAndIssuer(Long userId, String cardNo);

    Optional<UserCard> findByUser_UserIdAndCardNo(Long userId, String cardNo);


}
