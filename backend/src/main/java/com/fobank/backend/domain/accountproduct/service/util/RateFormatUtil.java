package com.fobank.backend.domain.accountproduct.service.util;

import java.math.BigDecimal;

public class RateFormatUtil {
    private RateFormatUtil() {}

    public static String pct(BigDecimal v) {
        if (v == null) return null;
        return v.stripTrailingZeros().toPlainString() + "%";
    }
}
