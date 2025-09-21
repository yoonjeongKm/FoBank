package com.fobank.backend.domain.account.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fobank.backend.common.config.SsafyOpenApiConfig;
import com.fobank.backend.common.dto.SsafyOpenApiHeader;
import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.common.util.SsafyOpenApiUtil;
import com.fobank.backend.domain.account.dto.AccountHolderRequestDTO;
import com.fobank.backend.domain.account.dto.AccountHolderResponseDTO;
import com.fobank.backend.domain.bank.entity.Bank;
import com.fobank.backend.domain.bank.repository.BankRepository;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.util.HashMap;
import java.util.Map;

/**
 * 계좌 정보 조회 서비스
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class AccountService {

    private final WebClient ssafyWebClient;
    private final SsafyOpenApiConfig ssafyOpenApiConfig;
    private final ObjectMapper objectMapper;
    private final BankRepository bankRepository;
    private final UserRepository userRepository;

    private static final String ACCOUNT_HOLDER_PATH = "/edu/demandDeposit/inquireDemandDepositAccountHolderName";

    /**
     * 계좌 예금주명 조회
     * 은행코드와 계좌번호를 받아서 매칭 검증 후 예금주 정보를 반환합니다.
     *
     * @param userId 사용자 ID (JWT에서 추출)
     * @param request 계좌 정보 요청 DTO (은행코드 + 계좌번호)
     * @return 계좌 예금주명 응답 DTO
     */
    @Transactional(readOnly = true)
    public AccountHolderResponseDTO getAccountHolder(Long userId, AccountHolderRequestDTO request) {
        // 1. 사용자 정보 조회 및 userKey 가져오기
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        // 2. 요청된 은행 코드가 우리 DB에 존재하는지 확인
        Bank requestedBank = bankRepository.findByBankCode(request.getBankCode())
                .orElseThrow(() -> new CustomException(ErrorCode.BANK_NOT_FOUND));

        // 3. SSAFY API 호출
        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "inquireDemandDepositAccountHolderName",
                ssafyOpenApiConfig,
                user.getUserKey()
        );

        Map<String, Object> apiRequest = new HashMap<>();
        apiRequest.put("Header", header);
        apiRequest.put("accountNo", request.getAccountNo());

        try {
            Map<String, Object> apiResponse = ssafyWebClient.post()
                    .uri(ACCOUNT_HOLDER_PATH)
                    .bodyValue(apiRequest)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .block();

            if (apiResponse == null || apiResponse.get("REC") == null) {
                throw new CustomException(ErrorCode.ACCOUNT_NOT_EXISTS);
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> rec = (Map<String, Object>) apiResponse.get("REC");

            String actualBankCode = (String) rec.get("bankCode");
            String bankName = (String) rec.get("bankName");
            String userName = (String) rec.get("userName");
            String accountNo = (String) rec.get("accountNo");

            // 4. 요청한 은행코드와 실제 계좌의 은행코드 매칭 검증
            if (!request.getBankCode().equals(actualBankCode)) {
                log.warn("은행코드 불일치 - 요청: {}, 실제: {}", request.getBankCode(), actualBankCode);
                throw new CustomException(ErrorCode.BANK_ACCOUNT_MISMATCH);
            }

            // 5. 성공 응답 생성 (우리 DB의 은행 영문명 사용)
            return AccountHolderResponseDTO.builder()
                    .accountNo(accountNo)
                    .bankCode(actualBankCode)
                    .bankName(requestedBank.getBankNmEn()) // 우리 DB의 영문명 사용
                    .userName(userName)
                    .build();

        } catch (WebClientResponseException e) {
            log.error("계좌 예금주 조회 API 호출 실패 - status: {}, body: {}",
                    e.getStatusCode(), e.getResponseBodyAsString());

            try {
                // SSAFY API 응답을 JSON으로 파싱
                Map<String, Object> errorResponse = objectMapper.readValue(
                        e.getResponseBodyAsString(),
                        new TypeReference<Map<String, Object>>() {}
                );

                @SuppressWarnings("unchecked")
                Map<String, Object> headerMap = (Map<String, Object>) errorResponse.get("Header");
                String responseCode = (String) headerMap.get("responseCode");

                // 에러 코드별 분기 처리
                switch (responseCode) {
                    case "A1003":
                        throw new CustomException(ErrorCode.ACCOUNT_NOT_EXISTS);
                    case "H1009":
                        throw new CustomException(ErrorCode.USER_KEY_INVALID);
                    case "H1008":
                        throw new CustomException(ErrorCode.API_KEY_INVALID);
                    case "H1000":
                        throw new CustomException(ErrorCode.HEADER_INVALID);
                    default:
                        throw new CustomException(ErrorCode.EXTERNAL_API_ERROR);
                }

            } catch (Exception parseException) {
                // JSON 파싱 실패 시 기본 에러
                log.error("SSAFY API 에러 응답 파싱 실패: {}", parseException.getMessage());
                throw new CustomException(ErrorCode.EXTERNAL_API_ERROR);
            }
        } catch (CustomException e) {
            // 이미 우리가 던진 커스텀 예외는 그대로 재던지기
            throw e;
        } catch (Exception e) {
            log.error("계좌 예금주 조회 중 오류 발생: {}", e.getMessage());
            throw new CustomException(ErrorCode.EXTERNAL_API_ERROR);
        }
    }
}