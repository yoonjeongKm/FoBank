package com.fobank.backend.domain.accountproduct.service;

import com.fobank.backend.common.config.SsafyOpenApiConfig;
import com.fobank.backend.common.dto.SsafyOpenApiHeader;
import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.common.util.SsafyOpenApiUtil;
import com.fobank.backend.domain.accountproduct.dto.*;
import com.fobank.backend.domain.accountproduct.entity.AccountProduct;
import com.fobank.backend.domain.accountproduct.repository.AccountProductRepository;
import com.fobank.backend.domain.bank.dto.BankListItemDTO;
import com.fobank.backend.domain.bank.entity.Bank;
import com.fobank.backend.domain.bank.repository.BankRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.data.domain.*;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.math.BigDecimal;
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

    private static final String CREATE_PRODUCT_PATH = "/edu/demandDeposit/createDemandDeposit";

    /**
     * 계좌 상품 등록
     * 싸피 OpenAPI에 상품을 등록한 후,
     * 응답으로 받은 고유번호와 정보를 내부 DB(account_product)에 저장합니다.
     *
     * @param request 계좌 상품 등록 요청 DTO
     * @return 계좌 상품 등록 응답 DTO
     */
    @Transactional
    public AccountProductCreateResponseDTO createAccountProduct(AccountProductCreateRequestDTO request) {
        // 은행 조회
        Bank bank = bankRepository.findByBankCode(request.getBankCode())
                .orElseThrow(() -> new IllegalArgumentException("은행 코드가 유효하지 않습니다."));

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
            return AccountProductCreateResponseDTO.builder()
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

   public AccountProductListResponseDTO getAccountProductList(Integer page, Integer size, String rateParam, String bankCode) {

        // 1) 페이지네이션 파라미터 검증
        if(page!= null && page < 1) throw new CustomException(ErrorCode.INVALID_PAGINATION, "페이지는 1 이상의 값이어야 합니다.");
        if(size!= null && size < 1) throw new CustomException(ErrorCode.INVALID_PAGINATION, "사이즈는 1 이상의 값이어야 합니다.");

        // 2) 정렬 (maxInterRate 내림차순, id 오름차순)
        Sort sort = Sort.by(Sort.Order.desc("maxInterRate"), Sort.Order.asc("id"));

       // 3) rate 범위 파싱 (예: "0,4" → min=0, max=4)
       AccountProductSpecs.RateRange rateRange = parseRateRangeStrict(rateParam);
       List<String> bankCodes = parseBankCodesOrNull(bankCode);

       // 3.5) bankCodes 존재 검증
       validateBankCodesExist(bankCodes);

       // 4) 스펙 조립
        Specification<AccountProduct> spec = Specification.allOf(
                AccountProductSpecs.createAvailTrue(),
                AccountProductSpecs.rateIndexRangeFilter(rateRange),
                AccountProductSpecs.bankCodeIn(bankCodes)
        );

        // 5) 페이징/전체 조회
       final Page<AccountProduct> pageData;
       if(page == null || size == null){
           List<AccountProduct> all = accountProductRepository.findAll(spec, sort);
           pageData = new PageImpl<>(all, Pageable.unpaged(), all.size());
       } else {
           Pageable pageable = PageRequest.of(page - 1, size, sort);
           pageData = accountProductRepository.findAll(spec, pageable);
       }

       // 6) DTO 변환
       List<AccountProductListItemDTO> items = pageData.getContent().stream()
                .map(ap -> AccountProductListItemDTO.builder()
                        .acctPrdId(ap.getId())
                        .acctPrdNm(ap.getAcctPrdNm())
                        .acctPrdNmEn(ap.getAcctPrdNmEn())
                        .basisInterRate(pct(ap.getBasisInterRate()))
                        .maxInterRate(pct(ap.getMaxInterRate()))
                        .acctPrdUniqueNo(ap.getAcctPrdUniqueNo())
                        .bank(BankListItemDTO.builder()
                                .bankCode(ap.getBank().getBankCode())
                                .bankNm(ap.getBank().getBankNm())
                                .bankNmEn(ap.getBank().getBankNmEn())
                                .bankLogoUrl(ap.getBank().getBankLogoUrl())
                                .build())
                        .build())
                .toList();

       // 7) 응답 DTO 조립
       int currentPage = (page == null || size == null) ? 1 : pageData.getNumber() + 1;
       int pageSize = (page == null || size == null) ? items.size() : pageData.getSize();

       return AccountProductListResponseDTO.builder()
               .page(currentPage)
               .size(pageSize)
               .total(pageData.getTotalElements())
               .acctPrdList(items)
               .build();
   }

    public AccountProductDetailResponseDTO getAccountProductDetail(Long acctPrdId) {
        // 1) 상품 조회
       AccountProduct ap = accountProductRepository.findById(acctPrdId)
               .orElseThrow(() -> new CustomException(ErrorCode.ACCOUNT_PRODUCT_NOT_FOUND));

         // 2) DTO 변환 및 반환
       return AccountProductDetailResponseDTO.builder()
               .acctPrdId(ap.getId())
               .acctNm(ap.getAcctPrdNm())
               .basisInterRate(pct(ap.getBasisInterRate()))
               .maxInterRate(pct(ap.getMaxInterRate()))
               .acctPrdInterRateDscrpt(ap.getAcctPrdInterRateDscrpt())
               .eligibilityCriteria(ap.getEligibilityCriteria())
               .acctCreateUrl(ap.getAcctCreateUrl())
               .bank(BankListItemDTO.builder()
                       .bankCode(ap.getBank().getBankCode())
                       .bankNm(ap.getBank().getBankNm())
                       .bankNmEn(ap.getBank().getBankNmEn())
                       .bankLogoUrl(ap.getBank().getBankLogoUrl())
                       .build())
               .build();
    }

    public static String pct(BigDecimal v) {
        if (v == null) return null;
        return v.stripTrailingZeros().toPlainString() + "%";
    }

    /** rate= "minIdx,maxIdx" → 범위 파싱 (연속 구간) */
    private AccountProductSpecs.RateRange parseRateRangeStrict(String rateParam) {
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

    private List<String> parseBankCodesOrNull(String bankParam) {
        if (bankParam == null || bankParam.isBlank()) return null;

        String[] toks = bankParam.split(",");
        List<String> codes = new ArrayList<>(toks.length);
        for (String t : toks) {
            String code = t.trim();
            if (code.isEmpty()) continue;
            // 형식 검증: 3자리 숫자 (예: 001, 090, 999)
            if (!code.matches("\\d{3}")) {
                throw new CustomException(ErrorCode.INVALID_BANK_CODE_FORMAT);
            }
            codes.add(code);
        }
        return codes.isEmpty() ? null : codes;
    }

    private void validateBankCodesExist(List<String> bankCodes) {
        if(bankCodes == null || bankCodes.isEmpty()) return;

        List<Bank> found = bankRepository.findByBankCodeIn(bankCodes);
        Set<String> foundCodes = new HashSet<>();
        for(Bank b : found) foundCodes.add(b.getBankCode());

        List<String> notFoundCodes = new ArrayList<>();
        for(String code : bankCodes) {
            if (!foundCodes.contains(code)) notFoundCodes.add(code);
        }

        if(!notFoundCodes.isEmpty()){
            throw new CustomException(ErrorCode.BANK_CODE_NOT_FOUND, "존재하지 않는 은행 코드: " + String.join(", ", notFoundCodes));
        }
    }

}
