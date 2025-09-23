package com.fobank.backend.domain.accountproduct.service;


import com.fobank.backend.domain.accountproduct.entity.AccountProduct;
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

    public static Specification<AccountProduct> rateIndexFilter(String rateParam){
        if(rateParam == null || rateParam.isEmpty()){
            return null;
        }

        Set<Integer> idxSet = new LinkedHashSet<>();
        for(String token : rateParam.split(",")){
            try{
                int v = Integer.parseInt(token.trim());
                if(v >= 0 && v <= 4) idxSet.add(v);
            } catch (NumberFormatException ignored){}
        }
        System.out.println("idxSet = " + idxSet);
        if(idxSet.isEmpty()){
            return null;
        }

        return (root, query, criteriaBuilder) -> {
            Expression<BigDecimal> effectiveRate = criteriaBuilder.<BigDecimal>selectCase()
                    .when(criteriaBuilder.isNotNull(root.get("maxInterRate")), root.get("maxInterRate"))
                    .otherwise(root.get("basisInterRate"));

            List<Predicate> orPredicates = new ArrayList<>();

            for(Integer idx : idxSet){
                switch (idx){
                    case 0 -> orPredicates.add(criteriaBuilder.and(
                            criteriaBuilder.greaterThanOrEqualTo(effectiveRate, bd("0.000")),
                            criteriaBuilder.lessThan(effectiveRate, bd("1.000"))
                    ));
                    case 1 -> orPredicates.add(criteriaBuilder.and(
                            criteriaBuilder.greaterThanOrEqualTo(effectiveRate, bd("1.000")),
                            criteriaBuilder.lessThan(effectiveRate, bd("2.000"))
                    ));
                    case 2 -> orPredicates.add(criteriaBuilder.and(
                            criteriaBuilder.greaterThanOrEqualTo(effectiveRate, bd("2.000")),
                            criteriaBuilder.lessThan(effectiveRate, bd("3.000"))
                    ));
                    case 3 -> orPredicates.add(criteriaBuilder.equal(effectiveRate, bd("3.000")));
                    case 4 -> orPredicates.add(criteriaBuilder.greaterThan(effectiveRate, bd("3.000")));
                }
            }

            return criteriaBuilder.or(orPredicates.toArray(new Predicate[0]));
        };
    }

    private static BigDecimal bd(String str){
        return new BigDecimal(str);
    }
}
