package com.fobank.backend.domain.accountproduct.service.parser;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.List;

@Component
public class BankCodeParser {

    public List<String> parseOrNull(String bankParam) {
        if (bankParam == null || bankParam.isBlank()) return null;

        String[] tokens = bankParam.split(",");
        List<String> codes = new ArrayList<>(tokens.length);
        for (String t : tokens) {
            String code = t.trim();
            if (code.isEmpty()) continue;
            // 형식 검증: 3자리 숫자 (예: 001, 090, 999)
            if (!code.matches("\\d{3}")) {
                throw new CustomException(ErrorCode.INVALID_BANK_CODE_FORMAT);
            }
            codes.add(code);
        }
        return codes.isEmpty() ? null : codes;
    }
}
