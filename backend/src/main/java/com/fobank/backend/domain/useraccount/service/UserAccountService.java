package com.fobank.backend.domain.useraccount.service;

import com.fobank.backend.common.config.SsafyOpenApiConfig;
import com.fobank.backend.common.dto.SsafyOpenApiHeader;
import com.fobank.backend.common.util.SsafyOpenApiUtil;
import com.fobank.backend.domain.accountproduct.entity.AccountProduct;
import com.fobank.backend.domain.accountproduct.repository.AccountProductRepository;
import com.fobank.backend.domain.bank.entity.Bank;
import com.fobank.backend.domain.bank.repository.BankRepository;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.repository.UserRepository;
import com.fobank.backend.domain.useraccount.dto.AvailableUserAccountResponseDTO;
import com.fobank.backend.domain.useraccount.dto.RegisteredUserAccountRequestDTO;
import com.fobank.backend.domain.useraccount.entity.UserAccount;
import com.fobank.backend.domain.useraccount.repository.UserAccountRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.core.ParameterizedTypeReference;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.reactive.function.client.WebClient;
import org.springframework.web.reactive.function.client.WebClientResponseException;

import java.util.*;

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

    private static final String INQUIRE_ACCOUNT_LIST_PATH = "/demandDeposit/inquireDemandDepositAccountList";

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
     * @param request 사용자 계좌 등록 요청 DTO
     * @return 등록된 계좌 개수
     */
    @Transactional
    public int registerUserAccounts(RegisteredUserAccountRequestDTO request) {
        // User 조회 및 userKey 가져오기
        User user = userRepository.findById(request.getUserId())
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
}
