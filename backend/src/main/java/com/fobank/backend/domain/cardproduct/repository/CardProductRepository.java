package com.fobank.backend.domain.cardproduct.repository;

import com.fobank.backend.domain.cardproduct.entity.CardProduct;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.Collection;
import java.util.List;
import java.util.Optional;



public interface CardProductRepository
        extends JpaRepository<CardProduct, Long>,
        JpaSpecificationExecutor<CardProduct> {

    @Query("""
    select distinct cp
    from CardProduct cp
    left join fetch cp.cardIssuer ci
    left join fetch cp.benefits b
    left join fetch b.ctg bc
    where cp.cardUniqueNo = :cardUniqueNo
    """)
    Optional<CardProduct> findByCardUniqueNoWithJoins(@Param("cardUniqueNo") String cardUniqueNo);

    Optional<CardProduct> findByCardUniqueNo(String cardUniqueNo);

    interface CardProductImageView {
        String getCardUniqueNo();
        String getCardPrdImgUrl();
    }

    List<CardProductImageView> findByCardUniqueNoIn(Collection<String> cardUniqueNos);
}