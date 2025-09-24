package com.fobank.backend.domain.qr.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.domain.qr.dto.PaymentQrRequestDTO;
import com.fobank.backend.domain.qr.dto.PaymentQrResponseDTO;
import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.client.j2se.MatrixToImageWriter;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.io.ByteArrayOutputStream;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.HashMap;
import java.util.Map;

/**
 * QR 코드 생성 관련 서비스
 * - 결제용 QR 코드 생성 기능 제공
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class QrService {

    private final ObjectMapper objectMapper;

    /**
     * 결제용 QR 코드를 생성합니다.
     * 가맹점 정보와 거래 금액을 포함한 QR 코드를 Base64 형태로 반환합니다.
     *
     * @param request 가맹점 고유번호, 가맹점명, 거래금액을 포함한 요청 DTO
     * @return Base64 인코딩된 QR 코드 이미지와 결제 정보를 포함한 응답 DTO
     */
    public PaymentQrResponseDTO generatePaymentQr(PaymentQrRequestDTO request) {
        validatePaymentRequest(request);

        try {
            // QR 코드에 포함될 결제 정보 생성
            Map<String, Object> qrData = createQrDataMap(request);
            String jsonData = objectMapper.writeValueAsString(qrData);

            log.info("QR 데이터 생성 완료: mchtUniqueNo={}, cardTxntBalance={}",
                    request.getMchtUniqueNo(), request.getCardTxntBalance());

            // QR 코드 이미지 생성
            String base64QrCode = createQrCodeImage(jsonData);

            return PaymentQrResponseDTO.builder()
                    .qrCode("data:image/png;base64," + base64QrCode)
                    .mchtUniqueNo(request.getMchtUniqueNo())
                    .mchtNm(request.getMchtNm())
                    .cardTxntBalance(request.getCardTxntBalance())
                    .build();

        } catch (Exception e) {
            log.error("결제 QR 코드 생성 실패: mchtUniqueNo={}, error={}",
                    request.getMchtUniqueNo(), e.getMessage());
            throw new CustomException(ErrorCode.QR_GENERATION_FAILED);
        }
    }

    /**
     * 결제 요청 데이터의 유효성을 검증합니다.
     */
    private void validatePaymentRequest(PaymentQrRequestDTO request) {
        if (!StringUtils.hasText(request.getMchtUniqueNo())) {
            throw new CustomException(ErrorCode.INVALID_MERCHANT_ID);
        }
        if (!StringUtils.hasText(request.getMchtNm())) {
            throw new CustomException(ErrorCode.INVALID_MERCHANT_NAME);
        }
        if (!StringUtils.hasText(request.getCardTxntBalance())) {
            throw new CustomException(ErrorCode.INVALID_TRANSACTION_AMOUNT);
        }

        // 금액이 숫자인지 확인 및 양수인지 검증
        try {
            BigDecimal amount = new BigDecimal(request.getCardTxntBalance());
            if (amount.compareTo(BigDecimal.ZERO) <= 0) {
                throw new CustomException(ErrorCode.INVALID_TRANSACTION_AMOUNT);
            }
        } catch (NumberFormatException e) {
            throw new CustomException(ErrorCode.INVALID_TRANSACTION_AMOUNT);
        }
    }

    /**
     * QR 코드에 포함될 결제 데이터 맵을 생성합니다.
     */
    private Map<String, Object> createQrDataMap(PaymentQrRequestDTO request) {
        Map<String, Object> qrData = new HashMap<>();
        qrData.put("mchtUniqueNo", request.getMchtUniqueNo());
        qrData.put("mchtNm", request.getMchtNm());
        qrData.put("cardTxntBalance", request.getCardTxntBalance());
        return qrData;
    }

    /**
     * 문자열 데이터를 QR 코드 이미지로 변환하여 Base64로 인코딩합니다.
     * UTF-8 인코딩을 사용하여 한글 깨짐 문제를 방지합니다.
     */
    private String createQrCodeImage(String qrData) throws Exception {
        QRCodeWriter qrCodeWriter = new QRCodeWriter();

        // UTF-8 인코딩 힌트 설정
        Map<EncodeHintType, Object> hints = new HashMap<>();
        hints.put(EncodeHintType.CHARACTER_SET, StandardCharsets.UTF_8.name());
        hints.put(EncodeHintType.MARGIN, 1); // 여백 설정

        BitMatrix bitMatrix = qrCodeWriter.encode(qrData, BarcodeFormat.QR_CODE, 300, 300, hints);

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        MatrixToImageWriter.writeToStream(bitMatrix, "PNG", outputStream);
        byte[] qrBytes = outputStream.toByteArray();

        return Base64.getEncoder().encodeToString(qrBytes);
    }
}