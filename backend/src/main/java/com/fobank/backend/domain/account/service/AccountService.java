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
            String userName = (String) rec.get("userName");
            String accountNo = (String) rec.get("accountNo");

            // 4. 요청한 은행코드와 실제 계좌의 은행코드 매칭 검증
            if (!request.getBankCode().equals(actualBankCode)) {
                log.warn("은행코드 불일치 - 요청: {}, 실제: {}", request.getBankCode(), actualBankCode);
                throw new CustomException(ErrorCode.BANK_ACCOUNT_MISMATCH);
            }

            // 5. 성공 응답 생성 (우리 DB의 은행 영문명 사용)
            return AccountHolderResponseDTO.builder()
                    .acctNo(accountNo)
                    .bankCode(actualBankCode)
                    .bankNmEn(requestedBank.getBankNmEn()) // 우리 DB의 영문명 사용
                    .acctHolder(userName)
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

    /**
     * 계좌 거래 내역 조회
     *
     * @param userId 사용자 ID (JWT에서 추출)
     * @param acctNo 계좌번호
     * @param startDate 조회 시작일자 (YYYYMMDD)
     * @param endDate 조회 종료일자 (YYYYMMDD)
     * @param type 거래 유형 (ALL, DEPOSIT, WITHDRAWAL)
     * @param page 페이지 번호 (null 또는 0이면 페이징 안함)
     * @param size 페이지 크기 (null 또는 0이면 전체 조회)
     * @param orderByType 정렬 순서 (ASC, DESC)
     * @return 거래 내역 조회 응답 DTO
     */
    @Transactional(readOnly = true)
    public TransactionListResponseDTO getTransactionHistory(Long userId, String acctNo,
                                                            String startDate, String endDate, String type, Integer page, Integer size, String orderByType) {
        // 1. 사용자 정보 조회 및 userKey 가져오기
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        // 2. 본인 계좌인지 확인
        UserAccount userAccount = userAccountRepository.findByAcctNoAndUser_UserId(acctNo, userId)
                .orElseThrow(() -> new CustomException(ErrorCode.ACCOUNT_NOT_FOUND));

        // 3. SSAFY API 호출을 위한 거래 유형 변환
        String transactionType = convertTransactionType(type);

        // 4. SSAFY API 호출
        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "inquireTransactionHistoryList",
                ssafyOpenApiConfig,
                user.getUserKey()
        );

        String apiStartDate = startDate != null ? startDate : "20250901";
        String apiEndDate = endDate != null ? endDate : getCurrentDate();


        Map<String, Object> apiRequest = new HashMap<>();
        apiRequest.put("Header", header);
        apiRequest.put("accountNo", acctNo);
        apiRequest.put("startDate", apiStartDate);
        apiRequest.put("endDate", apiEndDate);
        apiRequest.put("transactionType", transactionType);
        apiRequest.put("orderByType", orderByType);

        try {
            Map<String, Object> apiResponse = ssafyWebClient.post()
                    .uri(TRANSACTION_HISTORY_PATH)
                    .bodyValue(apiRequest)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .block();

            if (apiResponse == null || apiResponse.get("REC") == null) {
                throw new CustomException(ErrorCode.EXTERNAL_API_ERROR);
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> rec = (Map<String, Object>) apiResponse.get("REC");

            // 5. 응답 데이터 파싱 및 페이징 처리
            return buildTransactionResponse(userAccount, rec, page, size);

        } catch (WebClientResponseException e) {
            handleSsafyApiError(e, "계좌 거래내역 조회");
            return null;
        }
    }

    /**
     * 거래 유형 변환 (우리 시스템 → SSAFY API)
     */
    private String convertTransactionType(String type) {
        switch (type) {
            case "DEPOSIT":
                return "M"; // 입금
            case "WITHDRAWAL":
                return "D"; // 출금
            case "ALL":
            default:
                return "A"; // 전체
        }
    }

    /**
     * 거래 내역 응답 생성
     */
    private TransactionListResponseDTO buildTransactionResponse(UserAccount userAccount,
                                                                Map<String, Object> rec,
                                                                Integer page, Integer size) {
        // 전체 거래 내역 수
        String totalCountStr = (String) rec.get("totalCount");
        Integer totalCount = totalCountStr != null ? Integer.valueOf(totalCountStr) : 0;

        // 거래 내역 리스트
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> transactionList = (List<Map<String, Object>>) rec.get("list");

        // 페이징 처리
        List<Map<String, Object>> pagedTransactions = getPaginatedTransactions(transactionList, page, size);

        // 거래 내역 DTO 변환
        List<TransactionListResponseDTO.TransactionDetailDTO> transactionDetails =
                pagedTransactions.stream()
                        .map(this::convertToTransactionDetail)
                        .collect(Collectors.toList());

        // 계좌 잔액 조회 (거래 내역에서 가장 최근 거래의 잔액 사용)
        String currentBalance = "0";
        if (!transactionList.isEmpty()) {
            Map<String, Object> latestTransaction = transactionList.get(0);
            currentBalance = String.valueOf(latestTransaction.get("transactionAfterBalance"));
        }

        return TransactionListResponseDTO.builder()
                .page(page != null && page > 0 ? page : null)
                .size(size != null && size > 0 ? size : null)
                .total(totalCount)
                .accountNo(userAccount.getAcctNo())
                .acctNick(userAccount.getAcctNick())
                .acctPrdNmEn(userAccount.getAccountProduct().getAcctPrdNmEn())
                .acctBalance(currentBalance)
                .appliedInterRate(userAccount.getAppliedInterRate())
                .acctTxntList(transactionDetails)
                .build();
    }

    /**
     * 페이징 처리
     */
    private List<Map<String, Object>> getPaginatedTransactions(List<Map<String, Object>> transactions,
                                                               Integer page, Integer size) {
        if (transactions == null || transactions.isEmpty()) {
            return Collections.emptyList();
        }

        // page나 size가 null이거나 0이면 전체 데이터 반환
        if (page == null || size == null || page <= 0 || size <= 0) {
            return transactions;
        }

        int startIndex = (page - 1) * size;
        int endIndex = Math.min(startIndex + size, transactions.size());

        if (startIndex >= transactions.size()) {
            return Collections.emptyList();
        }

        return transactions.subList(startIndex, endIndex);
    }

    /**
     * SSAFY API 응답을 거래 상세 DTO로 변환
     */
    private TransactionListResponseDTO.TransactionDetailDTO convertToTransactionDetail(Map<String, Object> transaction) {
        // 거래 유형 변환 (transactionTypeName 기준)
        String transactionTypeName = (String) transaction.get("transactionTypeName");
        String convertedType = convertSsafyTransactionTypeName(transactionTypeName);

        // 거래 금액 (입금: +, 출금: -)
        Long balance = Long.valueOf(String.valueOf(transaction.get("transactionBalance")));
        String formattedBalance = formatTransactionBalance(convertedType, balance);

        // 날짜 시간 조합
        String transactionDate = (String) transaction.get("transactionDate");
        String transactionTime = (String) transaction.get("transactionTime");
        String formattedDateTime = formatDateTime(transactionDate, transactionTime);

        // 거래 고유번호로 DB에서 표시명 조회
        String transactionUniqueNo = String.valueOf(transaction.get("transactionUniqueNo"));
        String displayName = getDisplayName(transactionUniqueNo, convertedType);

        return TransactionListResponseDTO.TransactionDetailDTO.builder()
                .acctTxntUniqueNo(transactionUniqueNo)
                .acctTxntType(convertedType)
                .acctTxntBalance(formattedBalance)
                .balanceAfter(String.valueOf(transaction.get("transactionAfterBalance")))
                .acctTxntCreatedAt(formattedDateTime)
                .displayName(displayName)
                .build();
    }

    /**
     * SSAFY 거래 유형명을 우리 시스템 유형으로 변환
     */
    private String convertSsafyTransactionTypeName(String transactionTypeName) {
        if (transactionTypeName == null) {
            return "UNKNOWN";
        }

        switch (transactionTypeName) {
            case "입금":
                return "DEPOSIT";
            case "출금":
                return "WITHDRAWAL";
            case "입금(이체)":
                return "DEPOSIT_TRANSFER";
            case "출금(이체)":
                return "WITHDRAWAL_TRANSFER";
            default:
                return "UNKNOWN";
        }
    }

    /**
     * 거래 금액 포맷팅 (입금: +, 출금: -)
     */
    private String formatTransactionBalance(String transactionType, Long balance) {
        if ("DEPOSIT".equals(transactionType) || "DEPOSIT_TRANSFER".equals(transactionType)) {
            return "+" + balance;
        } else if ("WITHDRAWAL".equals(transactionType) || "WITHDRAWAL_TRANSFER".equals(transactionType)) {
            return "-" + balance;
        }
        return String.valueOf(balance);
    }

    /**
     * 표시명 조회 (이체: 상대방 예금주명, 일반: 거래 메모)
     */
    private String getDisplayName(String transactionUniqueNo, String transactionType) {
        try {
            // 거래 고유번호로 DB에서 거래 내역 조회
            Optional<AccountTransaction> transactionOpt = accountTransactionRepository
                    .findByAcctTxntUniqueNo(Long.valueOf(transactionUniqueNo));

            if (transactionOpt.isEmpty()) {
                return ""; // DB에 없는 경우 빈 문자열 반환
            }

            AccountTransaction accountTransaction = transactionOpt.get();

            // 이체 거래인 경우 Transfer 테이블에서 상대방 예금주명 조회
            if (isTransferType(transactionType)) {
                return getTransferDisplayName(accountTransaction);
            } else {
                // 일반 거래인 경우 거래 메모 반환
                return accountTransaction.getAcctTxntMemo() != null ?
                        accountTransaction.getAcctTxntMemo() : "";
            }

        } catch (Exception e) {
            log.warn("표시명 조회 실패: transactionUniqueNo={}, error={}",
                    transactionUniqueNo, e.getMessage());
            return "";
        }
    }

    /**
     * 이체 유형 여부 확인
     */
    private boolean isTransferType(String transactionType) {
        return "DEPOSIT_TRANSFER".equals(transactionType) ||
                "WITHDRAWAL_TRANSFER".equals(transactionType);
    }

    /**
     * 이체 거래의 표시명 조회 (Transfer 엔티티 연동)
     */
    private String getTransferDisplayName(AccountTransaction accountTransaction) {
        try {
            // Transfer 테이블에서 거래 고유번호로 이체 정보 조회
            Optional<Transfer> transferOpt = transferRepository
                    .findByTransactionUniqueNo(accountTransaction.getAcctTxntUniqueNo());

            if (transferOpt.isPresent()) {
                Transfer transfer = transferOpt.get();
                return transfer.getTnsfDisplayName();
            } else {
                // Transfer 정보가 없는 경우 거래 메모 반환
                return accountTransaction.getAcctTxntMemo() != null ?
                        accountTransaction.getAcctTxntMemo() : "";
            }

        } catch (Exception e) {
            log.warn("Transfer 표시명 조회 실패: acctTxntUniqueNo={}, error={}",
                    accountTransaction.getAcctTxntUniqueNo(), e.getMessage());
            // 실패 시 거래 메모 반환
            return accountTransaction.getAcctTxntMemo() != null ?
                    accountTransaction.getAcctTxntMemo() : "";
        }
    }

    /**
     * 날짜 시간 포맷팅 (YYYYMMDD + HHMMSS → ISO 8601)
     */
    private String formatDateTime(String date, String time) {
        try {
            // YYYYMMDD를 YYYY-MM-DD로 변환
            String formattedDate = date.substring(0, 4) + "-" +
                    date.substring(4, 6) + "-" +
                    date.substring(6, 8);

            // HHMMSS를 HH:MM:SS로 변환
            String formattedTime = time.substring(0, 2) + ":" +
                    time.substring(2, 4) + ":" +
                    time.substring(4, 6);

            return formattedDate + "T" + formattedTime;
        } catch (Exception e) {
            log.warn("날짜 시간 포맷팅 실패: date={}, time={}", date, time);
            return date + "T" + time;
        }
    }

    /**
     * 한 달 전 날짜를 YYYYMMDD 형식으로 반환
     */
    private String getOneMonthAgoDate() {
        return LocalDate.now().minusMonths(1).format(DateTimeFormatter.ofPattern("yyyyMMdd"));
    }

    /**
     * 현재 날짜를 YYYYMMDD 형식으로 반환
     */
    private String getCurrentDate() {
        return LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
    }
}