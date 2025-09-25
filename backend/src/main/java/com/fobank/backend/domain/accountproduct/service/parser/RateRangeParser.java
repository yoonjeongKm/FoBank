package com.fobank.backend.domain.accountproduct.service.parser;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.domain.accountproduct.spec.AccountProductSpecs;
import org.springframework.stereotype.Component;

@Component
public class RateRangeParser {
    /** rate= "minIdx,maxIdx" → 범위 파싱 (연속 구간) */
    public AccountProductSpecs.RateRange parseStrict(String rateParam) {
        if (rateParam == null || rateParam.isBlank()) {
            return null; // 파라미터 자체가 없으면 필터 미적용 (전체)
        }

        // 공백 제거
        String s = rateParam.trim();

        // 반드시 "숫자,숫자" 형태여야 함 (양끝 공백 허용, 중간 공백 허용 X)
        // 예: "0,4" OK / "0 , 4" NG / "0" NG / "0,4,5" NG
        String[] parts = s.split(",", -1);
        if (parts.length != 2 || parts[0].isBlank() || parts[1].isBlank()) {
            throw new CustomException(ErrorCode.INVALID_RATE_FORMAT, "금리는 'n,m' 형식이어야 합니다.");
        }

        try {
            int min = Integer.parseInt(parts[0]);
            int max = Integer.parseInt(parts[1]);

            if (min < 0 || max > 4 || min > max) {
                throw new CustomException(ErrorCode.RATE_INDEX_OUT_OF_RANGE, "금리는 0~4 사이의 숫자로 'n,m' n<=m 이어야합니다.");
            }
            return new AccountProductSpecs.RateRange(min, max);
        } catch (NumberFormatException e) {
            throw new CustomException(ErrorCode.INVALID_RATE_FORMAT, "금리는 정수여야합니다");
        }
    }
}
