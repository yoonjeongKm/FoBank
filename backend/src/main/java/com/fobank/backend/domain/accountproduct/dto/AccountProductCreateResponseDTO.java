package com.fobank.backend.domain.accountproduct.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

/**
 * 계좌 상품 등록 응답 DTO
 */
@Getter
@Setter
@Builder
public class AccountProductCreateResponseDTO {

    private String acctPrdUniqueNo;
    private String bankCode;
    private String bankName;
    private String acctPrdNm;
    private String acctPrdNmEn;
    private String acctPrdDscrpt;
    private String acctPrdInterRateDscrpt;
    private String eligibilityCriteria;
    private Boolean createAvail;
    private String acctCreateUrl;

    private String accountTypeName;  // SSAFY OpenAPI 응답 필드
    private String accountType;      // SSAFY OpenAPI 응답 필드
}
