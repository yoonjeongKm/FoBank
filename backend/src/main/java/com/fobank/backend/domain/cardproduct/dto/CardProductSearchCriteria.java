package com.fobank.backend.domain.cardproduct.dto;

import lombok.*;
import org.springframework.util.StringUtils;

import java.math.BigDecimal;

@Getter
@Setter
@Builder
@AllArgsConstructor
@NoArgsConstructor
public class CardProductSearchCriteria {

    private String ctg;

    private Long baselinePerformanceMin;

    private BigDecimal dscntRateMin;

    private String cardIssuer;

    public boolean hasCtg() { return StringUtils.hasText(ctg); }
    public boolean hasBaseline() { return baselinePerformanceMin != null; }
    public boolean hasRate() { return dscntRateMin != null; }
    public boolean hasIssuer() { return StringUtils.hasText(cardIssuer); }
}
