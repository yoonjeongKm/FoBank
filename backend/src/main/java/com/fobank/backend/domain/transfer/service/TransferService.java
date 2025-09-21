package com.fobank.backend.domain.transfer.service;

import com.fobank.backend.common.config.SsafyOpenApiConfig;
import com.fobank.backend.common.dto.SsafyOpenApiHeader;
import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.common.util.SsafyOpenApiUtil;
import com.fobank.backend.domain.bank.entity.Bank;
import com.fobank.backend.domain.bank.repository.BankRepository;
import com.fobank.backend.domain.transaction.entity.AccountTransaction;
import com.fobank.backend.domain.transaction.repository.AccountTransactionRepository;
import com.fobank.backend.domain.transfer.dto.TransferRequestDTO;
import com.fobank.backend.domain.transfer.dto.TransferResponseDTO;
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

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.Optional;

/**
 * 송금 관련 서비스
 */
@Slf4j
@Service
@RequiredArgsConstructor
public class TransferService {

    private final UserRepository userRepository;
    private final UserAccountRepository userAccountRepository;
    private final AccountTransactionRepository accountTransactionRepository;
    private final TransferRepository transferRepository;
    private final BankRepository bankRepository;
    private final WebClient ssafyWebClient;
    private final SsafyOpenApiConfig ssafyOpenApiConfig;

    private static final String TRANSFER_PATH = "/edu/demandDeposit/updateDemandDepositAccountTransfer";
    private static final String BALANCE_CHECK_PATH = "/edu/demandDeposit/inquireDemandDepositAccountBalance";

    /**
     * 송금 실행
     * 출금자와 입금자 양쪽 모두의 거래내역을 저장
     *- 헷갈려서 로직에 번호 달아놓음.
     * @param userId 사용자 ID
     * @param request 송금 요청 DTO
     * @return 송금 결과 DTO
     */
    @Transactional
    public TransferResponseDTO executeTransfer(Long userId, TransferRequestDTO request) {
        // 1. 사용자 검증
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        // 2. 출금 계좌 검증 및 락 적용 (본인 계좌여야 함)
        UserAccount withdrawalAccount = userAccountRepository.findByAcctNoAndUser_UserIdWithLock(
                        request.getFromAcctNo(), userId)
                .orElseThrow(() -> new CustomException(ErrorCode.ACCOUNT_NOT_FOUND));

        // 3. 출금 은행 검증
        Bank fromBank = bankRepository.findByBankCode(request.getFromBankCode())
                .orElseThrow(() -> new CustomException(ErrorCode.INVALID_ACCOUNT_NUMBER));

        // 4. 입금 은행 검증
        Bank toBank = bankRepository.findByBankCode(request.getToBankCode())
                .orElseThrow(() -> new CustomException(ErrorCode.INVALID_ACCOUNT_NUMBER));

        // 5. 동일 계좌 이체 검증
        if (request.getFromAcctNo().equals(request.getToAcctNo())) {
            throw new CustomException(ErrorCode.SAME_ACCOUNT_TRANSFER);
        }

        // 6. 잔액 확인
        Long currentBalance = getCurrentBalance(user.getUserKey(), request.getFromAcctNo());
        if (currentBalance < request.getAcctTxntBalance()) {
            throw new CustomException(ErrorCode.INSUFFICIENT_BALANCE);
        }

        try {
            // 7. SSAFY OpenAPI 호출
            Long transactionUniqueNo = callSsafyTransferApi(user.getUserKey(), request);

            // 8. 출금 거래 내역 저장 (출금자 입장)
            AccountTransaction withdrawalTransaction = AccountTransaction.builder()
                    .userAccount(withdrawalAccount)
                    .user(user)
                    .acctTxntType(AccountTransaction.TransactionType.WITHDRAWAL_TRANSFER)
                    .acctTxntBalance(request.getAcctTxntBalance())
                    .acctTxntUniqueNo(transactionUniqueNo)
                    .acctTxntMemo("WITHDRAWAL_TRANSFER")
                    .build();

            accountTransactionRepository.save(withdrawalTransaction);

            // 9. 입금자가 우리 시스템 사용자인지 확인
            Optional<UserAccount> depositAccountOpt = userAccountRepository.findByAcctNo(request.getToAcctNo());
            AccountTransaction depositTransaction = null;

            if (depositAccountOpt.isPresent()) {
                UserAccount depositAccount = depositAccountOpt.get();

                // 10. 입금 거래 내역 저장 (입금자 입장)
                depositTransaction = AccountTransaction.builder()
                        .userAccount(depositAccount)
                        .user(depositAccount.getUser())
                        .acctTxntType(AccountTransaction.TransactionType.DEPOSIT_TRANSFER)
                        .acctTxntBalance(request.getAcctTxntBalance())
                        .acctTxntUniqueNo(transactionUniqueNo + 1)
                        .acctTxntMemo("DEPOSIT_TRANSFER")
                        .build();

                accountTransactionRepository.save(depositTransaction);
            }

            // 11. 이체 상세 정보 저장 (1개만)
            Transfer transfer = Transfer.builder()
                    .withdrawalTransaction(withdrawalTransaction)
                    .depositTransaction(depositTransaction) // null일 수 있음
                    .tnsfAmount(request.getAcctTxntBalance())
                    .depositBankCode(request.getToBankCode())
                    .depositBankNmEn(toBank.getBankNmEn())
                    .depositAcctNo(request.getToAcctNo())
                    .withdrawalBankCode(request.getFromBankCode())
                    .withdrawalBankNmEn(fromBank.getBankNmEn())
                    .withdrawalAcctNo(request.getFromAcctNo())
                    .tnsfDisplayName(request.getAcctHolder())
                    .build();

            transferRepository.save(transfer);

            // 12. 응답 DTO 생성
            return TransferResponseDTO.builder()
                    .acctTxntUniqueNo(transactionUniqueNo)
                    .acctTxntBalance(request.getAcctTxntBalance())
                    .fromBankCode(request.getFromBankCode())
                    .fromBankNmEn(fromBank.getBankNmEn())
                    .fromAcctNo(request.getFromAcctNo())
                    .toBankCode(request.getToBankCode())
                    .toBankNmEn(toBank.getBankNmEn())
                    .toAcctNo(request.getToAcctNo())
                    .acctHolder(request.getAcctHolder())
                    .acctTxntCreatedAt(withdrawalTransaction.getAcctTxntCreatedAt())
                    .build();

        } catch (WebClientResponseException e) {
            log.error("송금 API 호출 실패 - status: {}, body: {}",
                    e.getStatusCode(), e.getResponseBodyAsString());
            throw new CustomException(ErrorCode.TRANSFER_FAILED);
        }
    }

    /**
     * SSAFY OpenAPI를 통해 현재 잔액 조회
     */
    private Long getCurrentBalance(String userKey, String accountNo) {
        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "inquireDemandDepositAccountBalance",
                ssafyOpenApiConfig,
                userKey
        );

        Map<String, Object> apiRequest = new HashMap<>();
        apiRequest.put("Header", header);
        apiRequest.put("accountNo", accountNo);

        try {
            Map<String, Object> apiResponse = ssafyWebClient.post()
                    .uri(BALANCE_CHECK_PATH)
                    .bodyValue(apiRequest)
                    .retrieve()
                    .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                    .block();

            @SuppressWarnings("unchecked")
            Map<String, Object> rec = (Map<String, Object>) apiResponse.get("REC");
            return Long.valueOf(String.valueOf(rec.get("accountBalance")));

        } catch (Exception e) {
            log.error("잔액 조회 실패: {}", e.getMessage());
            throw new CustomException(ErrorCode.TRANSFER_FAILED);
        }
    }


    /**
     * SSAFY 이체 API 호출
     */
    private Long callSsafyTransferApi(String userKey, TransferRequestDTO request) {
        SsafyOpenApiHeader header = SsafyOpenApiUtil.buildHeader(
                "updateDemandDepositAccountTransfer",
                ssafyOpenApiConfig,
                userKey
        );

        Map<String, Object> apiRequest = new HashMap<>();
        apiRequest.put("Header", header);
        apiRequest.put("depositAccountNo", request.getToAcctNo());
        apiRequest.put("transactionBalance", request.getAcctTxntBalance());
        apiRequest.put("withdrawalAccountNo", request.getFromAcctNo());
        apiRequest.put("depositTransactionSummary", "이체입금");
        apiRequest.put("withdrawalTransactionSummary", "이체출금");

        Map<String, Object> apiResponse = ssafyWebClient.post()
                .uri(TRANSFER_PATH)
                .bodyValue(apiRequest)
                .retrieve()
                .bodyToMono(new ParameterizedTypeReference<Map<String, Object>>() {})
                .block();

        // REC는 List 형태로 출금/입금 두 개의 거래를 반환
        @SuppressWarnings("unchecked")
        List<Map<String, Object>> recList = (List<Map<String, Object>>) apiResponse.get("REC");

        // 첫 번째 거래(출금)의 transactionUniqueNo 반환
        if (!recList.isEmpty()) {
            Map<String, Object> withdrawalRec = recList.get(0);
            return Long.valueOf(String.valueOf(withdrawalRec.get("transactionUniqueNo")));
        }

        throw new IllegalStateException("SSAFY API 응답에서 거래 정보를 찾을 수 없습니다.");
    }
}