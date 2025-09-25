package com.fobank.backend.domain.accountproduct.service;


import com.fobank.backend.domain.accountproduct.entity.AccountProduct;
import com.fobank.backend.domain.bank.entity.Bank;
import jakarta.persistence.criteria.*;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.*;

public final class AccountProductSpecs {
    private AccountProductSpecs() {}

    public static Specification<AccountProduct> createAvailTrue(){
        return (root, query, criteriaBuilder)
                -> criteriaBuilder.isTrue(root.get("createAvail"));
    }

    /**
     * rate 인덱스 범위 필터: 0~4 (연속)
     * 0:[0,1) 1:[1,2) 2:[2,3) 3:==3.000 4:(3, +∞)
     * 기준 이율: COALESCE(max_inter_rate, basis_inter_rate)
     */
    public static Specification<AccountProduct> rateIndexRangeFilter(RateRange range) {
        if (range == null) return null;

        return (root, query, cb) -> {
            Expression<BigDecimal> effective = cb.<BigDecimal>selectCase()
                    .when(cb.isNotNull(root.get("maxInterRate")), root.get("maxInterRate"))
                    .otherwise(root.get("basisInterRate"));

            List<Predicate> orPreds = new ArrayList<>();
            for (int idx = range.min(); idx <= range.max(); idx++) {
                switch (idx) {
                    case 0 -> orPreds.add(cb.and(
                            cb.greaterThanOrEqualTo(effective, bd("0.000")),
                            cb.lessThan(effective, bd("1.000"))
                    ));
                    case 1 -> orPreds.add(cb.and(
                            cb.greaterThanOrEqualTo(effective, bd("1.000")),
                            cb.lessThan(effective, bd("2.000"))
                    ));
                    case 2 -> orPreds.add(cb.and(
                            cb.greaterThanOrEqualTo(effective, bd("2.000")),
                            cb.lessThan(effective, bd("3.000"))
                    ));
                    case 3 -> orPreds.add(cb.equal(effective, bd("3.000")));
                    case 4 -> orPreds.add(cb.greaterThan(effective, bd("3.000")));
                }
            }
            return cb.or(orPreds.toArray(new Predicate[0]));
        };
    }

    public static Specification<AccountProduct> bankCodeIn(Collection<String> bankCodes) {
        if (bankCodes == null || bankCodes.isEmpty()) return null;

        return (root, query, cb) -> {
            Join<AccountProduct, Bank> bank = root.join("bank"); // ManyToOne join
            CriteriaBuilder.In<String> in = cb.in(bank.get("bankCode"));
            for (String code : bankCodes) in.value(code);
            return in;
        };
    }

    public record RateRange(int min, int max) {}

    private static BigDecimal bd(String s) { return new BigDecimal(s); }

}
