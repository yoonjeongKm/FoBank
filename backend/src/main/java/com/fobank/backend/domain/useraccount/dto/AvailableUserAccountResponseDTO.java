package com.fobank.backend.domain.useraccount.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

/**
 * 사용자 계좌 조회 응답 DTO
 * - 연결 가능한 계좌 정보 (싸피 OpenAPI 기준)
 */
@Getter
@Setter
@Builder
public class AvailableUserAccountResponseDTO {

    /** 계좌번호 */
    private String acctNo;

    /** 계좌 상품 영문명 */
    private String acctPrdNmEn;

    /** 은행 로고 URL */
    private String bankLogoUrl;
}
