package com.fobank.backend.domain.useraccount.service;

import com.fobank.backend.common.config.SsafyOpenApiConfig;
import com.fobank.backend.common.dto.SsafyOpenApiHeader;
import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.common.util.SsafyOpenApiUtil;
import com.fobank.backend.domain.accountproduct.entity.AccountProduct;
import com.fobank.backend.domain.accountproduct.repository.AccountProductRepository;
import com.fobank.backend.domain.bank.entity.Bank;
import com.fobank.backend.domain.bank.repository.BankRepository;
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
    private final AccountProductRepository accountProductRepository;

    private static final String INQUIRE_ACCOUNT_LIST_PATH = "/edu/demandDeposit/inquireDemandDepositAccountList";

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
            List<String> registeredAcctNos = userAccountRepository.findByUser_UserId(userId)
                    .stream()
                    .map(UserAccount::getAcctNo)
                    .toList();

            // SSAFY 응답에서 등록되지 않은 계좌만 필터링 → DTO 변환
            return recList.stream()
                    .filter(rec -> !registeredAcctNos.contains((String) rec.get("accountNo")))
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

            // 이미 등록된 계좌번호 조회
            List<String> registeredAcctNos = userAccountRepository.findByUser_UserId(user.getUserId())
                    .stream()
                    .map(UserAccount::getAcctNo)
                    .toList();

            int registeredCount = 0;

            for (Map<String, Object> rec : recList) {
                String acctNo = (String) rec.get("accountNo");
                if (registeredAcctNos.contains(acctNo)) {
                    continue; // 이미 등록된 계좌는 스킵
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
     * @param userId 사용자 ID (JWT 인증으로 추출)
     * @param page   페이지 번호(1-base, optional)
     * @param size   페이지 크기(optional)
     * @return 전체 잔액 합계와 계좌 상세 목록을 포함한 응답 DTO
     * @throws IllegalArgumentException 사용자를 찾을 수 없는 경우
     * @throws IllegalStateException    SSAFY OpenAPI 응답이 비정상인 경우
     */
    @Transactional(readOnly = true)
    public UserAccountListResponseDTO getUserAccounts(Long userId, Integer page, Integer size) {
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
            List<UserAccount> userAccounts = userAccountRepository.findByUser_UserId(userId);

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
                                        .bankLogoUrl(bank.getBankLogoUrl())
                                        .build())
                                .build();
                    })
                    .collect(Collectors.toList());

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

            // 전체 잔액 합산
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
        UserAccount userAccount = userAccountRepository.findByAcctNoAndUser_UserId(acctNo, userId)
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

            // DTO 변환 후 반환
            return UserAccountDetailResponseDTO.builder()
                    .acctNo(userAccount.getAcctNo())
                    .bankNmEn(userAccount.getAccountProduct().getBank().getBankNmEn())
                    .acctNick(userAccount.getAcctNick())
                    .acctPrdNmEn(userAccount.getAccountProduct().getAcctPrdNmEn())
                    .acctBalance(balance)
                    .appliedInterRate(userAccount.getAppliedInterRate() != null
                            ? userAccount.getAppliedInterRate().toPlainString() + "%"
                            : null)
                    .createdAt(createdAt)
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
        UserAccount userAccount = userAccountRepository.findByAcctNoAndUser_UserId(
                        request.getAcctNo(), userId)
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
}
