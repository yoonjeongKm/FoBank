package com.fobank.backend.domain.accountproduct.service;

import com.fobank.backend.common.config.SsafyOpenApiConfig;
import com.fobank.backend.common.dto.SsafyOpenApiHeader;
import com.fobank.backend.common.util.SsafyOpenApiUtil;
import com.fobank.backend.domain.accountproduct.dto.AccountProductCreateRequestDTO;
import com.fobank.backend.domain.accountproduct.dto.AccountProductResponseDTO;
import com.fobank.backend.domain.accountproduct.entity.AccountProduct;
import com.fobank.backend.domain.accountproduct.repository.AccountProductRepository;
import com.fobank.backend.domain.bank.entity.Bank;
import com.fobank.backend.domain.bank.repository.BankRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

/**
 * 계좌 상품 관련 서비스
 * SSAFY OpenAPI 호출과 내부 DB 저장을 함께 처리합니다.
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AccountProductService {

    private final AccountProductRepository accountProductRepository;
    private final BankRepository bankRepository;
    private final WebClient ssafyWebClient;
    private final SsafyOpenApiConfig ssafyOpenApiConfig;

    private static final String CREATE_PRODUCT_PATH = "/demandDeposit/createDemandDeposit";

    /**
     * 계좌 상품 등록
     * 싸피 OpenAPI에 상품을 등록한 후,
     * 응답으로 받은 고유번호와 정보를 내부 DB(account_product)에 저장합니다.
     *
     * @param request 계좌 상품 등록 요청 DTO
     * @return 계좌 상품 등록 응답 DTO
     */
    @Transactional
    public AccountProductResponseDTO createAccountProduct(AccountProductCreateRequestDTO request) {
        // 은행 조회
        Bank bank = bankRepository.findByBankCode(request.getBankCode())
                .orElseThrow(() -> new IllegalArgumentException("은행 코드가 유효하지 않습니다."));

        // SSAFY OpenAPI Header 생성
//        LocalDateTime now = LocalDateTime.now();
//        String date = now.format(DateTimeFormatter.ofPattern("yyyyMMdd"));
//        String time = now.format(DateTimeFormatter.ofPattern("HHmmss"));
//        String uniqueNo = date + time + String.format("%06d", new Random().nextInt(999999));
//
//        SsafyOpenApiHeader header = SsafyOpenApiHeader.builder()
//                .apiName("createDemandDeposit")
//                .transmissionDate(date)
//                .transmissionTime(time)
//                .institutionCode("00100")
//                .fintechAppNo("001")
//                .apiServiceCode("createDemandDeposit")
//                .institutionTransactionUniqueNo(uniqueNo)
//                .apiKey(ssafyOpenApiConfig.getApiKey())
//                .build();

        // 유틸 사용해서 SSAFY OpenAPI Header 생성
        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "createDemandDeposit",
                ssafyOpenApiConfig,
                null // 상품 생성 API라 userKey 필요 없음
        );

        // SSAFY OpenAPI 요청 Body 구성
        Map<String, Object> apiRequest = new HashMap<>();
        apiRequest.put("Header", header);
        apiRequest.put("bankCode", request.getBankCode());
        apiRequest.put("accountName", request.getAcctPrdNm());
        apiRequest.put("accountDescription", request.getAcctPrdDscrpt());

        try {
            // SSAFY OpenAPI 호출 (WebClient)
            Map<String, Object> apiResponse = ssafyWebClient.post()
                    .uri(CREATE_PRODUCT_PATH)
                    .bodyValue(apiRequest)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .block();

            if (apiResponse == null || apiResponse.get("REC") == null) {
                throw new IllegalStateException("싸피 OpenAPI 응답이 올바르지 않습니다.");
            }

            Object recObject = apiResponse.get("REC");
            if (!(recObject instanceof Map)) {
                throw new IllegalStateException("REC 필드가 올바른 형식이 아닙니다.");
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> rec = (Map<String, Object>) apiResponse.get("REC");

            // DB 저장
            AccountProduct accountProduct = AccountProduct.builder()
                    .bank(bank)
                    .acctPrdNm(request.getAcctPrdNm())
                    .acctPrdNmEn(request.getAcctPrdNmEn())
                    .acctPrdUniqueNo((String) rec.get("accountTypeUniqueNo"))
                    .acctPrdDscrpt(request.getAcctPrdDscrpt())
                    .basisInterRate(request.getBasisInterRate())
                    .maxInterRate(request.getMaxInterRate())
                    .acctPrdInterRateDscrpt(request.getAcctPrdInterRateDscrpt())
                    .eligibilityCriteria(request.getEligibilityCriteria())
                    .createAvail(request.getCreateAvail())
                    .acctCreateUrl(request.getAcctCreateUrl())
                    .build();

            accountProductRepository.save(accountProduct);

            // 응답 DTO 변환
            return AccountProductResponseDTO.builder()
                    .acctPrdUniqueNo((String) rec.get("accountTypeUniqueNo"))
                    .bankCode((String) rec.get("bankCode"))
                    .bankName((String) rec.get("bankName"))
                    .acctPrdNm((String) rec.get("accountName"))
                    .acctPrdNmEn(request.getAcctPrdNmEn())
                    .acctPrdDscrpt(request.getAcctPrdDscrpt())
                    .acctPrdInterRateDscrpt(request.getAcctPrdInterRateDscrpt())
                    .eligibilityCriteria(request.getEligibilityCriteria())
                    .createAvail(request.getCreateAvail())
                    .acctCreateUrl(request.getAcctCreateUrl())
                    .accountTypeName((String) rec.get("accountTypeName"))
                    .accountType((String) rec.get("accountType"))
                    .build();

        } catch (WebClientResponseException e) {
            // SSAFY OpenAPI 에러 본문 로그 찍기
            log.error("싸피 OpenAPI 호출 실패 - status: {}, body: {}",
                    e.getStatusCode(),
                    e.getResponseBodyAsString());
            throw e;
        }
    }
}
