package com.fobank.backend.domain.cardproduct.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

import java.time.Instant;
import java.time.LocalDateTime;
import java.util.List;

@Getter
@Setter
@Builder
public class CardProductCreateResponseDTO {

    private Long cardPrdId;
    private String cardUniqueNo;
    private Long cardIssuerId;
    private String cardIssuerCode;
    private String cardIssuerName;
    private String cardPrdNm;
    private String cardPrdDscrpt;
    private Long baselinePerformance;
    private String maxBenefitLimit;
    private String cardTypeCode;
    private String cardTypeName;
    private String cardPrdImgUrl;
    private Long cardPrdSize;
    private Boolean createAvail;
    private String cardCreateUrl;
    private LocalDateTime createdAt;

    // 혜택 PK만 반환
    private List<Long> benefitIds;
}
