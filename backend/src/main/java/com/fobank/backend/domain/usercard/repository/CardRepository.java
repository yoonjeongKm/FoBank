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

    Optional<UserCard> findByUser_UserIdAndCardNo(Long userId, String cardNo);


}
