package com.fobank.backend.domain.usercard.repository;

import com.fobank.backend.domain.usercard.entity.UserCard;
import jakarta.persistence.LockModeType;
import jakarta.persistence.QueryHint;
import org.springframework.data.jpa.repository.*;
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

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @QueryHints(@QueryHint(name="jakarta.persistence.lock.timeout", value="5000"))
    @Query("select uc from UserCard uc " +
            "where uc.user.userId = :userId and uc.cardNo = :cardNo")
    Optional<UserCard> findByUser_UserIdAndCardNoForUpdate(@Param("userId") Long userId,
                                                           @Param("cardNo") String cardNo);
}
