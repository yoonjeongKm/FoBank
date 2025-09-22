package com.fobank.backend.domain.usercard.dto;

import lombok.*;
import java.math.BigDecimal;

@Getter @Setter
@NoArgsConstructor @AllArgsConstructor @Builder
public class UserCardSearchCriteria {
    private String ctg;
    private Long baselinePerformanceMin;
    private BigDecimal dscntRateMin;
    private String cardIssuerNmEn;

    public boolean hasIssuer()   { return cardIssuerNmEn != null && !cardIssuerNmEn.isBlank(); }
    public boolean hasBaseline() { return baselinePerformanceMin != null; }
    public boolean hasCtg()      { return ctg != null && !ctg.isBlank(); }
    public boolean hasRate()     { return dscntRateMin != null; }
}
