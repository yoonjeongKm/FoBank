package com.fobank.backend.domain.cardproduct.repository;

import com.fobank.backend.domain.cardproduct.dto.CardProductSearchCriteria;
import com.fobank.backend.domain.cardproduct.entity.CardProduct;
import jakarta.persistence.criteria.*;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;

public class CardProductSpecifications {

    public static Specification<CardProduct> withFilters(CardProductSearchCriteria criteria) {
        return (root, query, cb) -> {
            query.distinct(true);

            Predicate predicate = cb.conjunction();

            // 카드사 영문명 필터
            if (criteria.hasIssuer()) {
                Path<String> issuerNameEn = root.get("cardIssuer").get("cardIssuerNmEn");
                predicate = cb.and(predicate,
                        cb.like(cb.lower(issuerNameEn), "%" + criteria.getCardIssuer().toLowerCase() + "%"));
            }

            // 기준실적 (>=)
            if (criteria.hasBaseline()) {
                predicate = cb.and(predicate,
                        cb.greaterThanOrEqualTo(root.get("baselinePerformance"), criteria.getBaselinePerformanceMin()));
            }

            // 혜택 카테고리/할인율
            if (criteria.hasCtg() || criteria.hasRate()) {
                Join<Object, Object> benefitsJoin = root.join("benefits", JoinType.LEFT);

                if (criteria.hasCtg()) {
                    Path<String> ctgNm = benefitsJoin.join("ctg", JoinType.LEFT).get("ctgNmEn");
                    predicate = cb.and(predicate,
                            cb.like(cb.lower(ctgNm), "%" + criteria.getCtg().toLowerCase() + "%"));
                }

                if (criteria.hasRate()) {
                    Path<BigDecimal> ratePath = benefitsJoin.get("dscontRate");
                    predicate = cb.and(predicate,
                            cb.greaterThanOrEqualTo(ratePath, criteria.getDscntRateMin()));
                }
            }

            return predicate;
        };
    }
}
