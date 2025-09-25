package com.fobank.backend.domain.account.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fobank.backend.common.config.SsafyOpenApiConfig;
import com.fobank.backend.common.dto.SsafyOpenApiHeader;
import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.common.util.SsafyOpenApiUtil;
import com.fobank.backend.domain.account.dto.*;
import com.fobank.backend.domain.bank.entity.Bank;
import com.fobank.backend.domain.bank.repository.BankRepository;
import com.fobank.backend.domain.transaction.dto.TransactionListResponseDTO;
import com.fobank.backend.domain.transaction.entity.AccountTransaction;
import com.fobank.backend.domain.transaction.repository.AccountTransactionRepository;
import com.fobank.backend.domain.transfer.entity.Transfer;
import com.fobank.backend.domain.transfer.repository.TransferRepository;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.repository.UserRepository;
import com.fobank.backend.domain.useraccount.entity.UserAccount;
import com.fobank.backend.domain.useraccount.repository.UserAccountRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

import static org.apache.tomcat.util.http.FastHttpDateFormat.getCurrentDate;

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
    private final UserAccountRepository userAccountRepository;
    private final AccountTransactionRepository accountTransactionRepository;
    private final TransferRepository transferRepository;
    private static final String ACCOUNT_HOLDER_PATH = "/edu/demandDeposit/inquireDemandDepositAccountHolderName";
    private static final String DEPOSIT_PATH = "/edu/demandDeposit/updateDemandDepositAccountDeposit";
    private static final String WITHDRAWAL_PATH = "/edu/demandDeposit/updateDemandDepositAccountWithdrawal";
    private static final String TRANSACTION_HISTORY_PATH = "/edu/demandDeposit/inquireTransactionHistoryList";
    /**
     * 계좌 예금주명 조회
     * 은행코드와 계좌번호를 받아서 SSAFY API 호출 후 이메일 검증하여 예금주 정보를 반환합니다.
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
        apiRequest.put("accountNo", request.getAcctNo());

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
            String ssafyUserName = (String) rec.get("userName"); // SSAFY API에서 반환된 이메일 앞부분
            String accountNo = (String) rec.get("accountNo");

            // 4. 요청한 은행코드와 실제 계좌의 은행코드 매칭 검증
            if (!request.getBankCode().equals(actualBankCode)) {
                log.warn("은행코드 불일치 - 요청: {}, 실제: {}", request.getBankCode(), actualBankCode);
                throw new CustomException(ErrorCode.BANK_ACCOUNT_MISMATCH);
            }

            // 5. 사용자 이메일에서 @ 앞부분 추출하여 SSAFY API 결과와 비교
            String userEmailPrefix = extractEmailPrefix(user.getEmail());

            if (!userEmailPrefix.equals(ssafyUserName)) {
                log.warn("사용자 이메일 불일치 - DB: {}, SSAFY API: {}", userEmailPrefix, ssafyUserName);
                throw new CustomException(ErrorCode.ACCOUNT_HOLDER_MISMATCH);
            }

            // 6. 성공 응답 생성 (우리 DB의 fullNm 사용)
            return AccountHolderResponseDTO.builder()
                    .acctNo(accountNo)
                    .bankCode(actualBankCode)
                    .bankNmEn(requestedBank.getBankNmEn())
                    .acctHolder(user.getFullNm()) // 우리 DB의 fullNm 사용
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

    /**
     * 이메일에서 @ 앞부분을 추출하는 유틸리티 메서드
     *
     * @param email 이메일 주소
     * @return @ 앞부분 문자열
     */
    private String extractEmailPrefix(String email) {
        if (email == null || !email.contains("@")) {
            throw new CustomException(ErrorCode.INVALID_EMAIL_FORMAT);
        }
        return email.substring(0, email.indexOf("@"));
    }

    /**
     * 계좌 입금 (이용기관에서 수행)
     *
     * @param request 입금 요청 DTO
     * @return 입금 응답 DTO
     */
    @Transactional
    public TransactionResponseDTO deposit(DepositRequestDTO request) {
        // 1. 입금할 계좌의 사용자 정보 조회
        UserAccount userAccount = userAccountRepository.findByAcctNo(request.getAcctNo())
                .orElseThrow(() -> new CustomException(ErrorCode.ACCOUNT_NOT_FOUND));

        User user = userAccount.getUser();

        // 2. SSAFY API 호출
        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "updateDemandDepositAccountDeposit",
                ssafyOpenApiConfig,
                user.getUserKey()
        );

        Map<String, Object> apiRequest = new HashMap<>();
        apiRequest.put("Header", header);
        apiRequest.put("accountNo", request.getAcctNo());
        apiRequest.put("transactionBalance", request.getTxntBalance());
        apiRequest.put("transactionSummary",
                request.getTxntSummary() != null ? request.getTxntSummary() : "Deposit");

        try {
            Map<String, Object> apiResponse = ssafyWebClient.post()
                    .uri(DEPOSIT_PATH)
                    .bodyValue(apiRequest)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .block();

            if (apiResponse == null || apiResponse.get("REC") == null) {
                throw new CustomException(ErrorCode.EXTERNAL_API_ERROR);
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> rec = (Map<String, Object>) apiResponse.get("REC");

            // 3. AccountTransaction 저장
            saveDepositTransaction(userAccount, request, rec);

            // 4. 응답 DTO 생성
            return TransactionResponseDTO.builder()
                    .txntUniqueNo(Long.valueOf(String.valueOf(rec.get("transactionUniqueNo"))))
                    .acctNo(request.getAcctNo())
                    .txntBalance(request.getTxntBalance())
                    .txntDate((String) rec.get("transactionDate"))
                    .txntType("DEPOSIT")
                    .txntSummary(request.getTxntSummary())
                    .build();

        } catch (WebClientResponseException e) {
            handleSsafyApiError(e, "계좌 입금");
            return null; // 실제로는 도달하지 않음
        }
    }

    /**
     * 계좌 출금 (이용기관에서 수행)
     *
     * @param request 출금 요청 DTO
     * @return 출금 응답 DTO
     */
    @Transactional
    public TransactionResponseDTO withdrawal(WithdrawalRequestDTO request) {
        // 1. 출금할 계좌의 사용자 정보 조회
        UserAccount userAccount = userAccountRepository.findByAcctNo(request.getAcctNo())
                .orElseThrow(() -> new CustomException(ErrorCode.ACCOUNT_NOT_FOUND));

        User user = userAccount.getUser();

        // 2. SSAFY API 호출
        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "updateDemandDepositAccountWithdrawal",
                ssafyOpenApiConfig,
                user.getUserKey()
        );

        Map<String, Object> apiRequest = new HashMap<>();
        apiRequest.put("Header", header);
        apiRequest.put("accountNo", request.getAcctNo());
        apiRequest.put("transactionBalance", request.getTxntBalance());
        apiRequest.put("transactionSummary",
                request.getTxntSummary() != null ? request.getTxntSummary() : "Withdrawal");

        try {
            Map<String, Object> apiResponse = ssafyWebClient.post()
                    .uri(WITHDRAWAL_PATH)
                    .bodyValue(apiRequest)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .block();

            if (apiResponse == null || apiResponse.get("REC") == null) {
                throw new CustomException(ErrorCode.EXTERNAL_API_ERROR);
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> rec = (Map<String, Object>) apiResponse.get("REC");

            // 3. AccountTransaction 저장
            saveWithdrawalTransaction(userAccount, request, rec);

            // 4. 응답 DTO 생성
            return TransactionResponseDTO.builder()
                    .txntUniqueNo(Long.valueOf(String.valueOf(rec.get("transactionUniqueNo"))))
                    .acctNo(request.getAcctNo())
                    .txntBalance(request.getTxntBalance())
                    .txntDate((String) rec.get("transactionDate"))
                    .txntType("WITHDRAWAL")
                    .txntSummary(request.getTxntSummary())
                    .build();

        } catch (WebClientResponseException e) {
            handleSsafyApiError(e, "계좌 출금");
            return null; // 실제로는 도달하지 않음
        }
    }

    /**
     * 입금 거래 내역 저장
     */
    private void saveDepositTransaction(UserAccount userAccount, DepositRequestDTO request, Map<String, Object> rec) {
        AccountTransaction transaction = AccountTransaction.builder()
                .userAccount(userAccount)
                .user(userAccount.getUser())
                .acctTxntType(AccountTransaction.TransactionType.DEPOSIT)
                .acctTxntBalance(request.getTxntBalance())
                .acctTxntUniqueNo(Long.valueOf(String.valueOf(rec.get("transactionUniqueNo"))))
                .acctTxntMemo(request.getTxntSummary())
                .build();

        accountTransactionRepository.save(transaction);
    }

    /**
     * 출금 거래 내역 저장
     */
    private void saveWithdrawalTransaction(UserAccount userAccount, WithdrawalRequestDTO request, Map<String, Object> rec) {
        AccountTransaction transaction = AccountTransaction.builder()
                .userAccount(userAccount)
                .user(userAccount.getUser())
                .acctTxntType(AccountTransaction.TransactionType.WITHDRAWAL)
                .acctTxntBalance(request.getTxntBalance())
                .acctTxntUniqueNo(Long.valueOf(String.valueOf(rec.get("transactionUniqueNo"))))
                .acctTxntMemo(request.getTxntSummary())
                .build();

        accountTransactionRepository.save(transaction);
    }

    /**
     * SSAFY API 에러 처리
     */
    private void handleSsafyApiError(WebClientResponseException e, String operation) {
        log.error("{} API 호출 실패 - status: {}, body: {}",
                operation, e.getStatusCode(), e.getResponseBodyAsString());

        try {
            Map<String, Object> errorResponse = objectMapper.readValue(
                    e.getResponseBodyAsString(),
                    new TypeReference<Map<String, Object>>() {}
            );

            @SuppressWarnings("unchecked")
            Map<String, Object> headerMap = (Map<String, Object>) errorResponse.get("Header");
            String responseCode = (String) headerMap.get("responseCode");

            switch (responseCode) {
                case "A1003":
                    throw new CustomException(ErrorCode.ACCOUNT_NOT_EXISTS);
                case "A1016":
                case "A1017":
                    throw new CustomException(ErrorCode.INSUFFICIENT_BALANCE);
                case "A1018":
                    throw new CustomException(ErrorCode.TRANSFER_LIMIT_EXCEEDED);
                case "H1009":
                    throw new CustomException(ErrorCode.USER_KEY_INVALID);
                case "H1008":
                    throw new CustomException(ErrorCode.API_KEY_INVALID);
                default:
                    throw new CustomException(ErrorCode.EXTERNAL_API_ERROR);
            }

        } catch (Exception parseException) {
            log.error("SSAFY API 에러 응답 파싱 실패: {}", parseException.getMessage());
            throw new CustomException(ErrorCode.EXTERNAL_API_ERROR);
        }
    }
}