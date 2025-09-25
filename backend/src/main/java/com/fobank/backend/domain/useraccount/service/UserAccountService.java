package com.fobank.backend.domain.useraccount.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fobank.backend.common.config.SsafyOpenApiConfig;
import com.fobank.backend.common.dto.SsafyOpenApiHeader;
import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.common.util.SsafyOpenApiUtil;
import com.fobank.backend.domain.accountproduct.entity.AccountProduct;
import com.fobank.backend.domain.accountproduct.repository.AccountProductRepository;
import com.fobank.backend.domain.bank.entity.Bank;
import com.fobank.backend.domain.bank.repository.BankRepository;
import com.fobank.backend.domain.transaction.dto.TransactionDetailResponseDTO;
import com.fobank.backend.domain.transaction.dto.TransactionListResponseDTO;
import com.fobank.backend.domain.transaction.entity.AccountTransaction;
import com.fobank.backend.domain.transaction.repository.AccountTransactionRepository;
import com.fobank.backend.domain.transfer.entity.Transfer;
import com.fobank.backend.domain.transfer.repository.TransferRepository;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.repository.UserRepository;
import com.fobank.backend.domain.useraccount.dto.*;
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

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;
import java.util.stream.Collectors;

/**
 * 사용자 계좌 관련 서비스
 * - SSAFY OpenAPI에서 계좌 목록을 가져와
 * - 우리 DB(user_account)에 이미 등록된 계좌를 제외한 계좌 목록 반환
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class UserAccountService {

    private final UserRepository userRepository;
    private final UserAccountRepository userAccountRepository;
    private final BankRepository bankRepository;
    private final WebClient ssafyWebClient;
    private final SsafyOpenApiConfig ssafyOpenApiConfig;
    private final ObjectMapper objectMapper;
    private final AccountProductRepository accountProductRepository;
    private final TransferRepository transferRepository;
    private final AccountTransactionRepository accountTransactionRepository;

    private static final String INQUIRE_ACCOUNT_LIST_PATH = "/edu/demandDeposit/inquireDemandDepositAccountList";
    private static final String TRANSACTION_HISTORY_PATH = "/edu/demandDeposit/inquireTransactionHistoryList";
    private static final String TRANSACTION_DETAIL_PATH = "/edu/demandDeposit/inquireTransactionHistory";
    private static final String CREATE_ACCOUNT_PATH = "/edu/demandDeposit/createDemandDepositAccount";
    /**
     * SSAFY OpenAPI에서 조회한 계좌 중
     * 우리 DB에 등록되지 않은 연결 가능한 계좌 목록을 반환합니다.
     *
     * @param userId 사용자 ID (JWT 적용 전 임시)
     * @return 연결 가능한 계좌 목록
     */
    @Transactional(readOnly = true)
    public List<AvailableUserAccountResponseDTO> getAvailableAccounts(Long userId) {
        // User 조회 및 userKey 가져오기
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));
        String userKey = user.getUserKey();

        // SSAFY OpenAPI Header 생성
        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "inquireDemandDepositAccountList",
                ssafyOpenApiConfig,
                userKey
        );

        Map<String, Object> apiRequest = new HashMap<>();
        apiRequest.put("Header", header);

        log.info("생성된 헤더: transmissionDate={}, transmissionTime={}",
                header.getTransmissionDate(), header.getTransmissionTime());
        try {
            // SSAFY OpenAPI 호출
            Map<String, Object> apiResponse = ssafyWebClient.post()
                    .uri(INQUIRE_ACCOUNT_LIST_PATH)
                    .bodyValue(apiRequest)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .block();

            if (apiResponse == null || apiResponse.get("REC") == null) {
                throw new IllegalStateException("싸피 OpenAPI 응답이 올바르지 않습니다.");
            }

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> recList = (List<Map<String, Object>>) apiResponse.get("REC");

            // 이미 등록된 계좌번호 조회
            List<String> connectedAcctNos = userAccountRepository.findByUser_UserIdAndAcctIsConnected(userId, true)
                    .stream()
                    .map(UserAccount::getAcctNo)
                    .toList();
            // SSAFY 응답에서 등록되지 않은 계좌만 필터링 → DTO 변환
            return recList.stream()
                    .filter(rec -> !connectedAcctNos.contains((String) rec.get("accountNo")))
                    .map(rec -> {
                        String bankCode = (String) rec.get("bankCode");
                        Bank bank = bankRepository.findByBankCode(bankCode).orElse(null);

                        // 우리 DB에서 계좌 상품 영문명 조회
                        String acctPrdNmEn = null;
                        if (bank != null) {
                            acctPrdNmEn = accountProductRepository
                                    .findByBank_IdAndAcctPrdNm(bank.getId(), (String) rec.get("accountName"))
                                    .map(AccountProduct::getAcctPrdNmEn)
                                    .orElse((String) rec.get("accountName"));
                        }

                        return AvailableUserAccountResponseDTO.builder()
                                .acctNo((String) rec.get("accountNo"))
                                .acctPrdNmEn(acctPrdNmEn)
                                .bankLogoUrl(bank != null ? bank.getBankLogoUrl() : null)
                                .build();
                    })
                    .toList();

        } catch (WebClientResponseException e) {
            log.error("싸피 OpenAPI 호출 실패 - status: {}, body: {}",
                    e.getStatusCode(),
                    e.getResponseBodyAsString());
            throw e;
        }
    }

    /**
     * SSAFY OpenAPI에서 계좌 목록을 불러와
     * 우리 DB(user_account)에 없는 계좌들을 등록합니다.
     *
     * @param userId JWT 인증에서 추출한 사용자 ID
     * @return 등록된 계좌 개수
     */
    @Transactional
    public int registerUserAccounts(Long userId) {
        // User 조회 및 userKey 가져오기
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));
        String userKey = user.getUserKey();

        // SSAFY OpenAPI Header 생성
        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "inquireDemandDepositAccountList",
                ssafyOpenApiConfig,
                userKey
        );

        Map<String, Object> apiRequest = new HashMap<>();
        apiRequest.put("Header", header);

        try {
            // SSAFY OpenAPI 호출
            Map<String, Object> apiResponse = ssafyWebClient.post()
                    .uri(INQUIRE_ACCOUNT_LIST_PATH)
                    .bodyValue(apiRequest)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .block();

            if (apiResponse == null || apiResponse.get("REC") == null) {
                throw new IllegalStateException("싸피 OpenAPI 응답이 올바르지 않습니다.");
            }

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> recList = (List<Map<String, Object>>) apiResponse.get("REC");

            // 현재 사용자의 모든 계좌 조회 (연결 해제된 계좌 포함)
            Map<String, UserAccount> existingAccounts = userAccountRepository.findByUser_UserId(user.getUserId())
                    .stream()
                    .collect(Collectors.toMap(UserAccount::getAcctNo, account -> account));

            int registeredCount = 0;

            for (Map<String, Object> rec : recList) {
                String acctNo = (String) rec.get("accountNo");

                // 이미 DB에 있는 계좌인지 확인
                if (existingAccounts.containsKey(acctNo)) {
                    UserAccount existingAccount = existingAccounts.get(acctNo);

                    // 연결 해제된 계좌라면 다시 연결
                    if (!existingAccount.getAcctIsConnected()) {
                        existingAccount.setAcctIsConnected(true);
                        userAccountRepository.save(existingAccount);
                        registeredCount++; // 재연결도 등록으로 카운트
                        log.info("계좌 재연결: {}", acctNo);
                    }
                    // 이미 연결된 계좌는 스킵
                    continue;
                }

                String bankCode = (String) rec.get("bankCode");
                String acctPrdNm = (String) rec.get("accountName");

                Bank bank = bankRepository.findByBankCode(bankCode)
                        .orElseThrow(() -> new IllegalArgumentException("은행 정보를 찾을 수 없습니다. code=" + bankCode));

                AccountProduct accountProduct = accountProductRepository
                        .findByBank_IdAndAcctPrdNm(bank.getId(), acctPrdNm)
                        .orElseThrow(() -> new IllegalArgumentException("계좌 상품을 찾을 수 없습니다. name=" + acctPrdNm));

                // UserAccount 엔티티 생성 및 저장
                UserAccount userAccount = UserAccount.builder()
                        .user(user)
                        .accountProduct(accountProduct)
                        .acctNo(acctNo)
                        .acctNick(null) // 별칭은 최초 null, 이후 사용자가 입력
                        .appliedInterRate(accountProduct.getBasisInterRate())
                        .acctIsConnected(true)
                        .build();

                userAccountRepository.save(userAccount);
                registeredCount++;
            }

            return registeredCount;

        } catch (WebClientResponseException e) {
            log.error("싸피 OpenAPI 호출 실패 - status: {}, body: {}",
                    e.getStatusCode(),
                    e.getResponseBodyAsString());
            throw e;
        }
    }

    /**
     * 등록된 사용자 계좌 목록을 조회합니다.
     * SSAFY OpenAPI에서 최신 잔액을 조회해 DB(user_account)에 등록된 계좌별로 반영합니다.
     * 주계좌는 항상 맨 위에, 나머지는 잔액 내림차순으로 정렬합니다.
     *
     * @param userId        사용자 ID (JWT 인증으로 추출)
     * @param page          페이지 번호(1-base, optional)
     * @param size          페이지 크기(optional)
     * @param excludeAcctNo 제외할 계좌번호 (송금 시 출금 계좌 제외용, optional)
     * @return 전체 잔액 합계와 계좌 상세 목록을 포함한 응답 DTO
     * @throws IllegalArgumentException 사용자를 찾을 수 없는 경우
     * @throws IllegalStateException    SSAFY OpenAPI 응답이 비정상인 경우
     */
    @Transactional(readOnly = true)
    public UserAccountListResponseDTO getUserAccounts(Long userId, Integer page, Integer size, String excludeAcctNo) {
        // 사용자 조회
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        String userKey = user.getUserKey();

        // SSAFY OpenAPI Header 생성
        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "inquireDemandDepositAccountList",
                ssafyOpenApiConfig,
                userKey
        );

        Map<String, Object> apiRequest = new HashMap<>();
        apiRequest.put("Header", header);

        log.info("생성된 헤더: transmissionDate={}, transmissionTime={}",
                header.getTransmissionDate(), header.getTransmissionTime());
        try {
            // SSAFY OpenAPI 호출
            Map<String, Object> apiResponse = ssafyWebClient.post()
                    .uri(INQUIRE_ACCOUNT_LIST_PATH)
                    .bodyValue(apiRequest)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .block();

            if (apiResponse == null || apiResponse.get("REC") == null) {
                throw new IllegalStateException("싸피 OpenAPI 응답이 올바르지 않습니다.");
            }

            @SuppressWarnings("unchecked")
            List<Map<String, Object>> recList = (List<Map<String, Object>>) apiResponse.get("REC");

            // DB에서 사용자 계좌 조회
            List<UserAccount> userAccounts = userAccountRepository.findByUser_UserIdAndAcctIsConnected(userId, true);

            // DTO 변환
            List<UserAccountListResponseDTO.AccountResponseDTO> accounts = userAccounts.stream()
                    .map(ua -> {
                        Map<String, Object> matched = recList.stream()
                                .filter(rec -> ua.getAcctNo().equals(rec.get("accountNo")))
                                .findFirst()
                                .orElse(null);

                        Object balanceObj = matched != null ? matched.get("accountBalance") : null;
                        String balance = balanceObj != null ? String.valueOf(balanceObj) : "0";

                        Bank bank = ua.getAccountProduct().getBank();

                        return UserAccountListResponseDTO.AccountResponseDTO.builder()
                                .acctId(ua.getId())
                                .acctNo(ua.getAcctNo())
                                .acctNick(ua.getAcctNick())
                                .acctPrdNmEn(ua.getAccountProduct().getAcctPrdNmEn())
                                .acctBalance(balance)
                                .isPrimary(user.getPrimaryAcctId() != null &&
                                        user.getPrimaryAcctId().equals(ua.getId()))
                                .bank(UserAccountListResponseDTO.AccountResponseDTO.BankDTO.builder()
                                        .bankNmEn(bank.getBankNmEn())
                                        .bankCode(bank.getBankCode())
                                        .bankLogoUrl(bank.getBankLogoUrl())
                                        .build())
                                .build();
                    })
                    .collect(Collectors.toList());

            // 제외할 계좌번호가 있다면 필터링
            if (excludeAcctNo != null && !excludeAcctNo.trim().isEmpty()) {
                accounts = accounts.stream()
                        .filter(account -> !account.getAcctNo().equals(excludeAcctNo.trim()))
                        .collect(Collectors.toList());
            }

            // 주계좌가 제일 먼저 보이게 함!! 나머지는 잔액 내림차순 정렬~!
            accounts = accounts.stream()
                    .sorted((a, b) -> {
                        // 주계좌 우선
                        if (Boolean.TRUE.equals(a.getIsPrimary()) && !Boolean.TRUE.equals(b.getIsPrimary())) {
                            return -1;
                        }
                        if (!Boolean.TRUE.equals(a.getIsPrimary()) && Boolean.TRUE.equals(b.getIsPrimary())) {
                            return 1;
                        }
                        // 잔액 내림차순
                        long balanceA = parseBalance(a.getAcctBalance());
                        long balanceB = parseBalance(b.getAcctBalance());
                        return Long.compare(balanceB, balanceA);
                    })
                    .toList();

            // 전체 잔액 합산 (제외된 계좌는 총 잔액에서도 제외)
            long totalBalance = accounts.stream()
                    .mapToLong(acc -> parseBalance(acc.getAcctBalance()))
                    .sum();

            // 페이징 처리
            if (page != null && size != null) {
                int fromIndex = Math.min(Math.max((page - 1) * size, 0), accounts.size());
                int toIndex = Math.min(fromIndex + size, accounts.size());
                accounts = accounts.subList(fromIndex, toIndex);
            }

            return UserAccountListResponseDTO.builder()
                    .totalBalance(String.valueOf(totalBalance))
                    .accounts(accounts)
                    .build();

        } catch (WebClientResponseException e) {
            log.error("싸피 OpenAPI 호출 실패 - status: {}, body: {}",
                    e.getStatusCode(),
                    e.getResponseBodyAsString());
            throw e;
        }
    }

    /**
     * 문자열 잔액을 long 값으로 변환합니다.
     * 쉼표, 공백 등 숫자가 아닌 문자는 제거 후 파싱합니다.
     *
     * @param balance 계좌 잔액 문자열
     * @return long 타입 잔액 (변환 실패 시 0)
     */
    private long parseBalance(String balance) {
        try {
            return Long.parseLong(balance.replaceAll("[^0-9]", ""));
        } catch (Exception e) {
            return 0L;
        }
    }


    /**
     * 특정 계좌의 상세 정보를 조회합니다.
     *
     * 처리 흐름:
     * 1. DB에서 사용자(User) 조회
     * 2. 해당 사용자 소유의 계좌(UserAccount) 검증
     * 3. SSAFY OpenAPI(inquireDemandDepositAccountBalance) 호출 → 최신 잔액, 개설일 등 조회
     * 4. DB의 계좌 상품 정보와 SSAFY 응답을 합쳐서 DTO(UserAccountDetailResponseDTO) 변환
     *
     * @param userId JWT 인증에서 추출한 사용자 ID
     * @param acctNo 조회할 계좌번호
     * @return 계좌 상세 응답 DTO (계좌번호, 은행명, 별칭, 상품명, 잔액, 금리, 개설일 등)
     * @throws IllegalArgumentException 사용자가 존재하지 않거나 계좌가 해당 사용자 소유가 아닐 경우
     * @throws IllegalStateException    SSAFY OpenAPI 응답이 비정상인 경우
     */
    @Transactional(readOnly = true)
    public UserAccountDetailResponseDTO getUserAccountDetail(Long userId, String acctNo) {
        // 사용자 조회
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalArgumentException("사용자를 찾을 수 없습니다."));

        String userKey = user.getUserKey();

        // 해당 유저가 소유한 계좌인지 확인
        UserAccount userAccount = userAccountRepository.findByAcctNoAndUser_UserIdAndAcctIsConnected(acctNo, userId, true)
                .orElseThrow(() -> new IllegalArgumentException("해당 계좌를 찾을 수 없습니다."));

        // SSAFY OpenAPI Header 생성
        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "inquireDemandDepositAccountBalance",
                ssafyOpenApiConfig,
                userKey
        );

        Map<String, Object> apiRequest = new HashMap<>();
        apiRequest.put("Header", header);
        apiRequest.put("accountNo", acctNo);

        try {
            // SSAFY OpenAPI 호출
            Map<String, Object> apiResponse = ssafyWebClient.post()
                    .uri("/edu/demandDeposit/inquireDemandDepositAccountBalance")
                    .bodyValue(apiRequest)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .block();

            if (apiResponse == null || apiResponse.get("REC") == null) {
                throw new IllegalStateException("싸피 OpenAPI 응답이 올바르지 않습니다.");
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> rec = (Map<String, Object>) apiResponse.get("REC");

            String balance = String.valueOf(rec.get("accountBalance"));
            String createdAtStr = (String) rec.get("accountCreatedDate"); // "YYYYMMDD"
            LocalDate createdAt = LocalDate.parse(createdAtStr, java.time.format.DateTimeFormatter.BASIC_ISO_DATE);

            // 은행 정보 가져오기
            Bank bank = userAccount.getAccountProduct().getBank();

            // DTO 변환 후 반환
            return UserAccountDetailResponseDTO.builder()
                    .acctNo(userAccount.getAcctNo())
                    .acctNick(userAccount.getAcctNick())
                    .acctPrdNmEn(userAccount.getAccountProduct().getAcctPrdNmEn())
                    .acctBalance(balance)
                    .appliedInterRate(userAccount.getAppliedInterRate() != null
                            ? userAccount.getAppliedInterRate().toPlainString() + "%"
                            : null)
                    .createdAt(createdAt)
                    .bank(UserAccountDetailResponseDTO.BankDTO.builder()
                            .bankNmEn(bank.getBankNmEn())
                            .bankCode(bank.getBankCode())
                            .bankLogoUrl(bank.getBankLogoUrl())
                            .build())
                    .build();

        } catch (WebClientResponseException e) {
            log.error("싸피 OpenAPI 호출 실패 - status: {}, body: {}",
                    e.getStatusCode(),
                    e.getResponseBodyAsString());
            throw e;
        }
    }

    /**
     * 계좌 별칭 수정
     *
     * @param userId 사용자 ID (JWT에서 추출)
     * @param request 계좌 별칭 수정 요청 DTO
     * @return 계좌 별칭 수정 응답 DTO
     */
    @Transactional
    public UpdateAcctNickResponseDTO updateAcctNick(Long userId, UpdateAcctNickRequestDTO request) {
        // 사용자 소유의 계좌인지 확인
        UserAccount userAccount = userAccountRepository.findByAcctNoAndUser_UserIdAndAcctIsConnected(
                        request.getAcctNo(), userId, true)
                .orElseThrow(() -> new CustomException(ErrorCode.ACCOUNT_NOT_FOUND));

        // 계좌 별칭 업데이트
        userAccount.setAcctNick(request.getAcctNick());
        userAccountRepository.save(userAccount);

        // 응답 DTO 생성
        return UpdateAcctNickResponseDTO.builder()
                .acctNo(userAccount.getAcctNo())
                .acctNick(userAccount.getAcctNick())
                .build();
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
                                                            String startDate, String endDate, String type,
                                                            Integer page, Integer size, String orderByType) {
        // 1. 사용자 정보 조회 및 userKey 가져오기
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        // 2. 본인 계좌인지 확인
        UserAccount userAccount = userAccountRepository.findByAcctNoAndUser_UserIdAndAcctIsConnected(acctNo, userId, true)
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
     * 거래 내역 상세 조회
     *
     * @param userId 사용자 ID (JWT에서 추출)
     * @param acctNo 계좌번호
     * @param transactionUniqueNo 거래 고유번호
     * @return 거래 내역 상세 응답 DTO
     */
    @Transactional(readOnly = true)
    public TransactionDetailResponseDTO getTransactionDetail(Long userId, String acctNo, Long transactionUniqueNo) {
        // 1. 사용자 정보 조회 및 userKey 가져오기
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        // 2. 본인 계좌인지 확인
        UserAccount userAccount = userAccountRepository.findByAcctNoAndUser_UserIdAndAcctIsConnected(acctNo, userId, true)
                .orElseThrow(() -> new CustomException(ErrorCode.ACCOUNT_NOT_FOUND));

        // 3. SSAFY API 호출
        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "inquireTransactionHistory",
                ssafyOpenApiConfig,
                user.getUserKey()
        );

        Map<String, Object> apiRequest = new HashMap<>();
        apiRequest.put("Header", header);
        apiRequest.put("accountNo", acctNo);
        apiRequest.put("transactionUniqueNo", transactionUniqueNo);

        try {
            Map<String, Object> apiResponse = ssafyWebClient.post()
                    .uri(TRANSACTION_DETAIL_PATH)
                    .bodyValue(apiRequest)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .block();

            if (apiResponse == null || apiResponse.get("REC") == null) {
                throw new CustomException(ErrorCode.EXTERNAL_API_ERROR);
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> rec = (Map<String, Object>) apiResponse.get("REC");

            // 4. 응답 데이터 변환
            return buildTransactionDetailResponse(userAccount, rec, transactionUniqueNo);

        } catch (WebClientResponseException e) {
            handleSsafyApiError(e, "거래 내역 상세 조회");
            return null;
        }
    }

    /**
     * 거래 유형 변환 (우리 시스템 → SSAFY API)
     */
    private String convertTransactionType(String type) {
        switch (type) {
            case "DEPOSIT" -> {
                return "M"; // 입금
            }
            case "WITHDRAWAL" -> {
                return "D"; // 출금
            }
            default -> {
                return "A"; // 전체
            }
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
     * 거래 내역 상세 응답 생성
     */
    private TransactionDetailResponseDTO buildTransactionDetailResponse(UserAccount userAccount,
                                                                        Map<String, Object> rec,
                                                                        Long transactionUniqueNo) {
        // SSAFY API 응답에서 데이터 추출
        String transactionTypeName = (String) rec.get("transactionTypeName");
        String convertedType = convertSsafyTransactionTypeName(transactionTypeName);

        Long balance = Long.valueOf(String.valueOf(rec.get("transactionBalance")));
        String formattedBalance = formatTransactionBalance(convertedType, balance);

        String transactionDate = (String) rec.get("transactionDate");
        String transactionTime = (String) rec.get("transactionTime");
        String formattedDateTime = formatDateTime(transactionDate, transactionTime);

        // DB에서 거래 내역 조회하여 displayName과 입출금처 정보 구성
        String displayName = getDisplayName(String.valueOf(transactionUniqueNo), convertedType);

        // 거래 유형별 입출금처 정보 설정
        TransactionDetailResponseDTO.TransactionPartyInfo[] partyInfo = getTransactionPartyInfo(
                transactionUniqueNo, convertedType, userAccount);

        return TransactionDetailResponseDTO.builder()
                .acctTxntUniqueNo(String.valueOf(transactionUniqueNo))
                .acctTxntType(convertedType)
                .acctTxntBalance(formattedBalance)
                .balanceAfter(String.valueOf(rec.get("transactionAfterBalance")))
                .acctTxntCreatedAt(formattedDateTime)
                .displayName(displayName)
                .depositSource(partyInfo[0])
                .withdrawalSource(partyInfo[1])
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
            case "입금" -> {
                return "DEPOSIT";
            }
            case "출금" -> {
                return "WITHDRAWAL";
            }
            case "입금(이체)" -> {
                return "DEPOSIT_TRANSFER";
            }
            case "출금(이체)" -> {
                return "WITHDRAWAL_TRANSFER";
            }
            default -> {
                return "UNKNOWN";
            }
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

//    /**
//     * 이체 거래의 표시명 조회 (Transfer 엔티티 연동)
//     */
//    private String getTransferDisplayName(AccountTransaction accountTransaction) {
//        try {
//            // Transfer 테이블에서 거래 고유번호로 이체 정보 조회
//            Optional<Transfer> transferOpt = transferRepository
//                    .findByTransactionUniqueNo(accountTransaction.getAcctTxntUniqueNo());
//
//            if (transferOpt.isPresent()) {
//                Transfer transfer = transferOpt.get();
//                return transfer.getTnsfDisplayName();
//            } else {
//                // Transfer 정보가 없는 경우 거래 메모 반환
//                return accountTransaction.getAcctTxntMemo() != null ?
//                        accountTransaction.getAcctTxntMemo() : "";
//            }
//
//        } catch (Exception e) {
//            log.warn("Transfer 표시명 조회 실패: acctTxntUniqueNo={}, error={}",
//                    accountTransaction.getAcctTxntUniqueNo(), e.getMessage());
//            // 실패 시 거래 메모 반환
//            return accountTransaction.getAcctTxntMemo() != null ?
//                    accountTransaction.getAcctTxntMemo() : "";
//        }
//    }

    /**
     * 이체 거래의 표시명 조회 (수정된 버전)
     */
    private String getTransferDisplayName(AccountTransaction accountTransaction) {
        try {
            // Transfer 테이블에서 거래 고유번호로 이체 정보 조회
            Optional<Transfer> transferOpt = transferRepository
                    .findByTransactionUniqueNo(accountTransaction.getAcctTxntUniqueNo());

            if (transferOpt.isPresent()) {
                Transfer transfer = transferOpt.get();
                String currentAccountNo = accountTransaction.getUserAccount().getAcctNo();

                if (currentAccountNo.equals(transfer.getWithdrawalAcctNo())) {
                    // 현재 계좌가 출금 계좌 = 돈을 보낸 사람
                    // 받는 사람의 실제 이름 조회 (JOIN 사용)
                    return getUserNameByAccountNo(transfer.getDepositAcctNo());

                } else if (currentAccountNo.equals(transfer.getDepositAcctNo())) {
                    // 현재 계좌가 입금 계좌 = 돈을 받은 사람
                    // tnsfDisplayName 사용 (보낸 사람이 입력한 받는 사람 표시명)
                    return transfer.getTnsfDisplayName();
                }
            }

            // Transfer 정보가 없거나 매칭되지 않는 경우 거래 메모 반환
            return accountTransaction.getAcctTxntMemo() != null ?
                    accountTransaction.getAcctTxntMemo() : "";

        } catch (Exception e) {
            log.warn("Transfer 표시명 조회 실패: transactionUniqueNo={}, error={}",
                    accountTransaction.getAcctTxntUniqueNo(), e.getMessage());
            return "";
        }
    }

    /**
     * 계좌번호로 사용자 이름 조회
     */
    private String getUserNameByAccountNo(String accountNo) {
        try {
            Optional<UserAccount> userAccountOpt = userAccountRepository.findByAcctNo(accountNo);

            if (userAccountOpt.isPresent()) {
                return userAccountOpt.get().getUser().getFullNm();
            } else {
                log.warn("계좌번호로 사용자를 찾을 수 없습니다: {}", accountNo);
                return "알 수 없음";
            }
        } catch (Exception e) {
            log.warn("사용자 이름 조회 실패: accountNo={}, error={}", accountNo, e.getMessage());
            return "알 수 없음";
        }
    }
    /**
     * 거래 당사자 정보 조회 (수정된 버전)
     */
    private TransactionDetailResponseDTO.TransactionPartyInfo[] getTransactionPartyInfo(
            Long transactionUniqueNo, String transactionType, UserAccount userAccount) {

        if (isTransferType(transactionType)) {
            // 이체 거래인 경우 Transfer 테이블에서 정보 조회
            return getTransferPartyInfo(transactionUniqueNo);
        } else {
            // 일반 거래인 경우
            return getNormalTransactionPartyInfo(transactionType, userAccount);
        }
    }

    /**
     * 이체 거래의 입출금처 정보 설정 (수정된 버전)
     */
    private TransactionDetailResponseDTO.TransactionPartyInfo[] getTransferPartyInfo(Long transactionUniqueNo) {

        try {
            Optional<Transfer> transferOpt = transferRepository
                    .findByTransactionUniqueNo(transactionUniqueNo);

            if (transferOpt.isPresent()) {
                Transfer transfer = transferOpt.get();

                TransactionDetailResponseDTO.TransactionPartyInfo depositSource =
                        TransactionDetailResponseDTO.TransactionPartyInfo.builder()
                                .bankNmEn(transfer.getDepositBankNmEn())
                                .accountNo(transfer.getDepositAcctNo())
                                .build();

                TransactionDetailResponseDTO.TransactionPartyInfo withdrawalSource =
                        TransactionDetailResponseDTO.TransactionPartyInfo.builder()
                                .bankNmEn(transfer.getWithdrawalBankNmEn())
                                .accountNo(transfer.getWithdrawalAcctNo())
                                .build();

                return new TransactionDetailResponseDTO.TransactionPartyInfo[]{depositSource, withdrawalSource};
            }
        } catch (Exception e) {
            log.warn("이체 정보 조회 실패: transactionUniqueNo={}", transactionUniqueNo);
        }

        return new TransactionDetailResponseDTO.TransactionPartyInfo[]{null, null};
    }

    /**
     * 일반 거래의 입출금처 정보 설정 (수정된 버전)
     */
    private TransactionDetailResponseDTO.TransactionPartyInfo[] getNormalTransactionPartyInfo(
            String transactionType, UserAccount userAccount) {

        TransactionDetailResponseDTO.TransactionPartyInfo depositSource = null;
        TransactionDetailResponseDTO.TransactionPartyInfo withdrawalSource = null;

        if ("DEPOSIT".equals(transactionType)) {
            // 일반 입금: 입금처는 내 계좌
            depositSource = TransactionDetailResponseDTO.TransactionPartyInfo.builder()
                    .bankNmEn(userAccount.getAccountProduct().getBank().getBankNmEn())
                    .accountNo(userAccount.getAcctNo())
                    .build();

            // 출금처는 null (외부)
            withdrawalSource = null;

        } else if ("WITHDRAWAL".equals(transactionType)) {
            // 일반 출금: 출금처는 내 계좌
            withdrawalSource = TransactionDetailResponseDTO.TransactionPartyInfo.builder()
                    .bankNmEn(userAccount.getAccountProduct().getBank().getBankNmEn())
                    .accountNo(userAccount.getAcctNo())
                    .build();

            // 입금처는 null (외부)
            depositSource = null;
        }

        return new TransactionDetailResponseDTO.TransactionPartyInfo[]{depositSource, withdrawalSource};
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
     * 현재 날짜를 YYYYMMDD 형식으로 반환
     */
    private String getCurrentDate() {
        return LocalDate.now().format(DateTimeFormatter.ofPattern("yyyyMMdd"));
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
     * 계좌 연결 해제 (Soft Delete)
     * 실제 레코드는 삭제하지 않고 acct_is_connected를 false로 변경
     * 기존 거래 내역과 이체 내역은 모두 유지됨
     *
     * @param userId 사용자 ID (JWT에서 추출)
     * @param acctNo 연결 해제할 계좌번호
     * @return 연결 해제 응답 DTO
     */
    @Transactional
    public DisconnectAccountResponseDTO disconnectAccount(Long userId, String acctNo) {
        // 사용자 소유의 연결된 계좌인지 확인
        UserAccount userAccount = userAccountRepository.findByAcctNoAndUser_UserIdAndAcctIsConnected(acctNo, userId, true)
                .orElseThrow(() -> new CustomException(ErrorCode.ACCOUNT_NOT_FOUND));

        // 주계좌인 경우 주계좌 설정 해제
        User user = userAccount.getUser();
        if (user.getPrimaryAcctId() != null && user.getPrimaryAcctId().equals(userAccount.getId())) {
            user.setPrimaryAcctId(null);
            userRepository.save(user);
        }

        // 연결 해제 (Soft Delete)
        userAccount.setAcctIsConnected(false);
        userAccountRepository.save(userAccount);

        // 응답 DTO 생성
        return DisconnectAccountResponseDTO.builder()
                .acctNo(acctNo)
                .acctNick(userAccount.getAcctNick())
                .disconnectedAt(LocalDateTime.now())
                .build();
    }


    /**
     * 계좌 생성 (SSAFY OpenAPI 호출)
     * 주의: 이 API는 SSAFY에만 계좌를 생성하며, 우리 DB에는 등록되지 않습니다.
     * 계좌를 앱에 연결하려면 별도의 등록 API를 호출해야 합니다.
     *
     * @param userId 사용자 ID (JWT에서 추출)
     * @param request 계좌 생성 요청 DTO
     * @return 계좌 생성 응답 DTO
     */
    @Transactional
    public CreateAccountResponseDTO createAccount(Long userId, CreateAccountRequestDTO request) {
        // 1. 사용자 정보 조회 및 userKey 가져오기
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        // 2. SSAFY API 호출
        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "createDemandDepositAccount",
                ssafyOpenApiConfig,
                user.getUserKey()
        );

        Map<String, Object> apiRequest = new HashMap<>();
        apiRequest.put("Header", header);
        apiRequest.put("accountTypeUniqueNo", request.getAccountTypeUniqueNo());

        try {
            Map<String, Object> apiResponse = ssafyWebClient.post()
                    .uri(CREATE_ACCOUNT_PATH)
                    .bodyValue(apiRequest)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .block();

            if (apiResponse == null || apiResponse.get("REC") == null) {
                throw new CustomException(ErrorCode.EXTERNAL_API_ERROR);
            }

            @SuppressWarnings("unchecked")
            Map<String, Object> rec = (Map<String, Object>) apiResponse.get("REC");

            // 3. 응답 데이터 파싱
            String bankCode = (String) rec.get("bankCode");
            String accountNo = (String) rec.get("accountNo");

            @SuppressWarnings("unchecked")
            Map<String, Object> currencyMap = (Map<String, Object>) rec.get("currency");
            String currency = (String) currencyMap.get("currency");
            String currencyName = (String) currencyMap.get("currencyName");

            // 4. 응답 DTO 생성
            return CreateAccountResponseDTO.builder()
                    .bankCode(bankCode)
                    .accountNo(accountNo)
                    .currency(CreateAccountResponseDTO.CurrencyInfo.builder()
                            .currency(currency)
                            .currencyName(currencyName)
                            .build())
                    .build();

        } catch (WebClientResponseException e) {
            handleSsafyApiError(e, "계좌 생성");
            return null; // 실제로는 도달하지 않음
        }
    }
}
