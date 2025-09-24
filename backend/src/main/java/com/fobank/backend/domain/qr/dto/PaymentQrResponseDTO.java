package com.fobank.backend.domain.qr.dto;

import lombok.Builder;
import lombok.Getter;
import lombok.Setter;

/**
 * 결제용 QR 코드 생성 응답 DTO
 */
@Getter
@Setter
@Builder
public class PaymentQrResponseDTO {

    /** Base64 인코딩된 QR 코드 이미지 */
    private String qrCode;

    /** 가맹점 고유번호 */
    private String mchtUniqueNo;

    /** 가맹점명 */
    private String mchtNm;

    /** 거래 금액 */
    private String cardTxntBalance;

//    /** QR 생성 시간 (timestamp) */
//    private Long timestamp;
}