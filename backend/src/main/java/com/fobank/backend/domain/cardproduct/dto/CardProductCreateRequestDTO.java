package com.fobank.backend.domain.cardproduct.dto;

import lombok.Getter;
import lombok.Setter;

import java.math.BigDecimal;
import java.util.List;

/**
 * 카드 상품 등록 요청 DTO
 * DB card_product, benefit 테이블과 매핑
 */
@Getter
@Setter
public class CardProductCreateRequestDTO {

    /** 카드사(PK) */
    private Long cardIssuerId;

    /** 카드 상품명 */
    private String cardPrdNm;

    /** 카드 상품 설명 */
    private String cardPrdDscrpt;

    /** 기준실적 (원) */
    private Long baselinePerformance;

    /** 카드 이미지 URL */
    private String cardPrdImgUrl;

    /** 이미지 파일 사이즈 등 부가정보 */
    private String cardPrdSize;

    /** 신규 발급 가능 여부 */
//    private Boolean createAvail;

    /** 카드 발급/신청 URL */
    private String cardCreateUrl;

    /** 혜택 리스트 */
    private List<BenefitCreateDTO> benefits;

    @Getter @Setter
    public static class BenefitCreateDTO {
        /** 카테고리(PK) */
        private String categoryId;
        /** 할인율 (%) DECIMAL(5,2) */
        private String discountRate;
    }
}
