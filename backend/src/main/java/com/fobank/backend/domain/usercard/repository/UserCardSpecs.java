//
//package com.fobank.backend.domain.usercard.repository;
//
//import com.fobank.backend.domain.usercard.entity.UserCard;
//import com.fobank.backend.domain.usercard.dto.UserCardSearchCriteria;
//import jakarta.persistence.criteria.JoinType;
//import org.springframework.data.jpa.domain.Specification;
//
//public final class UserCardSpecs {
//
//    private UserCardSpecs() {}
//
//    public static Specification<UserCard> filterBy(Long userId, UserCardSearchCriteria c) {
//        return (root, query, cb) -> {
//            var p = cb.conjunction();
//
//            //내 카드만 (userId 기준)
//            p.getExpressions().add(
//                    cb.equal(root.get("user").get("userId"), userId)
//            );
//
//            //카드사 영문명 (cardPrd.cardIssuer.cardIssuerNmEn 가정)
//            if (c.getCardIssuerNmEn() != null && !c.getCardIssuerNmEn().isBlank()) {
//                var cardPrd = root.join("cardPrd", JoinType.INNER);
//                var issuer = cardPrd.join("cardIssuer", JoinType.LEFT);
//                p.getExpressions().add(
//                        cb.like(cb.lower(issuer.get("cardIssuerNmEn")),
//                                "%" + c.getCardIssuerNmEn().toLowerCase() + "%")
//                );
//            }
//
//            //기준실적 하한
//            if (c.getBaselinePerformanceMin() != null) {
//                var cardPrd = root.join("cardPrd", JoinType.INNER);
//                p.getExpressions().add(
//                        cb.greaterThanOrEqualTo(cardPrd.get("baselinePerformance"), c.getBaselinePerformanceMin())
//                );
//            }
//
//            //최소 할인율 하한 (cardPrd.dscntRate 또는 Benefit 기준)
//            if (c.getDscntRateMin() != null) {
//                var cardPrd = root.join("cardPrd", JoinType.INNER);
//                p.getExpressions().add(
//                        cb.greaterThanOrEqualTo(cardPrd.get("dscntRate"), c.getDscntRateMin())
//                );
//            }
//
//            // 혜택 카테고리 필터
//            if (c.getCtg() != null && !c.getCtg().isBlank()) {
//                var cardPrd  = root.join("cardPrd", JoinType.INNER);
//                var benefits = cardPrd.join("benefits", JoinType.LEFT);
//                var category = benefits.join("ctg", JoinType.LEFT);
//
//                p.getExpressions().add(
//                        cb.or(
//                                cb.equal(category.get("ctgNm"), c.getCtg()),
//                                cb.equal(category.get("ctgCode"), c.getCtg())
//                        )
//                );
//                query.distinct(true); // 조인으로 인한 중복 제거
//            }
//
//            return p;
//        };
//    }
//}
package com.fobank.backend.domain.usercard.repository;

import com.fobank.backend.domain.usercard.dto.UserCardSearchCriteria;
import com.fobank.backend.domain.usercard.entity.UserCard;
import jakarta.persistence.criteria.*;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;

public final class UserCardSpecs {

    private UserCardSpecs() {}

    public static Specification<UserCard> filterBy(Long userId, UserCardSearchCriteria criteria) {
        return (root, query, cb) -> {
            query.distinct(true);

            Predicate predicate = cb.conjunction();

            // 0) 내 카드만
            predicate = cb.and(predicate,
                    cb.equal(root.get("user").get("userId"), userId));

            // 1) 카드사 영문명 (userCard -> cardPrd -> cardIssuer.cardIssuerNmEn)
            if (criteria.hasIssuer()) {
                Path<String> issuerNameEn = root
                        .join("cardPrd", JoinType.INNER)
                        .join("cardIssuer", JoinType.LEFT)
                        .get("cardIssuerNmEn");
                predicate = cb.and(predicate,
                        cb.like(cb.lower(issuerNameEn), "%" + criteria.getCardIssuerNmEn().toLowerCase() + "%"));
            }

            // 2) 기준실적 하한 (userCard -> cardPrd.baselinePerformance >= ?)
            if (criteria.hasBaseline()) {
                Path<Long> baseline = root
                        .join("cardPrd", JoinType.INNER)
                        .get("baselinePerformance");
                predicate = cb.and(predicate,
                        cb.greaterThanOrEqualTo(baseline, criteria.getBaselinePerformanceMin()));
            }

            // 3) 혜택 카테고리 / 최소 할인율 (userCard -> cardPrd -> benefits ...)
            if (criteria.hasCtg() || criteria.hasRate()) {
                Join<Object, Object> cardPrd = root.join("cardPrd", JoinType.INNER);
                Join<Object, Object> benefits = cardPrd.join("benefits", JoinType.LEFT);

                // 3-1) 카테고리명(영문) like
                if (criteria.hasCtg()) {
                    Path<String> ctgNmEn = benefits.join("ctg", JoinType.LEFT).get("ctgNmEn");
                    predicate = cb.and(predicate,
                            cb.like(cb.lower(ctgNmEn), "%" + criteria.getCtg().toLowerCase() + "%"));
                }

                // 3-2) 할인율(%) >=
                if (criteria.hasRate()) {
                    Path<BigDecimal> ratePath = benefits.get("dscntRate");
                    predicate = cb.and(predicate,
                            cb.greaterThanOrEqualTo(ratePath, criteria.getDscntRateMin()));
                }
            }

            return predicate;
        };
    }
}
