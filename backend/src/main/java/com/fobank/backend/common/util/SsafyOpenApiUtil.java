package com.fobank.backend.common.util;

import com.fobank.backend.common.config.SsafyOpenApiConfig;
import com.fobank.backend.common.dto.SsafyOpenApiHeader;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.Random;

/**
 * SSAFY OpenAPI 공통 헤더 유틸리티
 * - 날짜/시간/고유번호 생성
 * - Header DTO 생성
 */
public class SsafyOpenApiUtil {

    private static final DateTimeFormatter DATE_FORMAT = DateTimeFormatter.ofPattern("yyyyMMdd");
    private static final DateTimeFormatter TIME_FORMAT = DateTimeFormatter.ofPattern("HHmmss");

    /**
     * SSAFY OpenAPI Header 생성
     * @param apiName API 이름 (예: createDemandDeposit)
     * @param config  OpenAPI 설정 (apiKey, 기관코드 등)
     * @param userKey 사용자 키 (선택, 없는 경우 null)
     * @return SSAFY OpenAPI Header DTO
     */
    public static SsafyOpenApiHeader buildHeader(String apiName, SsafyOpenApiConfig config, String userKey) {
        LocalDateTime now = LocalDateTime.now();
        String date = now.format(DATE_FORMAT);
        String time = now.format(TIME_FORMAT);
        String uniqueNo = date + time + String.format("%06d", new Random().nextInt(999999));

        return SsafyOpenApiHeader.builder()
                .apiName(apiName)
                .transmissionDate(date)
                .transmissionTime(time)
                .institutionCode("00100") // 고정
                .fintechAppNo("001") // 고정
                .apiServiceCode(apiName)
                .institutionTransactionUniqueNo(uniqueNo)
                .apiKey(config.getApiKey())
                .userKey(userKey) // 필요 없는 API라면 null
                .build();
    }
}
