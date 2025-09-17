package com.fobank.backend.domain.accountproduct.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;

/**
 * 계좌 상품 등록 요청 DTO
 * DB account_product 테이블과 매핑되며 camelCase 규칙을 따릅니다.
 */
@Getter
@Setter
public class AccountProductCreateRequestDTO {

    /** 은행 코드 */
    private String bankCode;

    /** 계좌 상품명 (한글) */
    private String acctPrdNm;

    /** 계좌 상품 영문명 */
    private String acctPrdNmEn;

    /** 계좌 상품 설명 */
    private String acctPrdDscrpt;

    /** 기본 금리 (%) */
    private BigDecimal basisInterRate;

    /** 최대 금리 (%) */
    private BigDecimal maxInterRate;

    /** 금리 상세 설명 (우대조건 등) */
    private String acctPrdInterRateDscrpt;

    /** 가입 자격 조건 */
    private String eligibilityCriteria;

    /** 신규 가입 가능 여부 */
    private Boolean createAvail;

    /** 계좌 개설 URL */
    private String acctCreateUrl;
}
