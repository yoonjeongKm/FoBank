package com.fobank.backend.domain.transaction.service;

import com.fobank.backend.domain.transaction.entity.AccountTransaction;
import com.fobank.backend.domain.transaction.repository.AccountTransactionRepository;
import com.fobank.backend.domain.useraccount.entity.UserAccount;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Propagation;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.List;
import java.util.Map;

@Slf4j
@Service
@RequiredArgsConstructor
public class TransactionService {

    private final AccountTransactionRepository accountTransactionRepository;

    /**
     * 새로운 거래들을 DB에 저장 (별도 트랜잭션)
     */
    @Transactional(propagation = Propagation.REQUIRES_NEW)
    public void saveNewTransactions(List<Map<String, Object>> transactions, UserAccount userAccount) {
        transactions.forEach(txn -> saveTransactionIfNeeded(txn, userAccount));
    }

    /**
     * 거래 내역을 DB에 저장 (신용카드 거래 등..)
     */
    private void saveTransactionIfNeeded(Map<String, Object> transaction, UserAccount userAccount) {
        Long transactionUniqueNo = Long.valueOf(String.valueOf(transaction.get("transactionUniqueNo")));

        // 이미 DB에 있는지 확인
        if (accountTransactionRepository.findByAcctTxntUniqueNo(transactionUniqueNo).isPresent()) {
            return;
        }

        String transactionSummary = (String) transaction.get("transactionSummary");

        // 메모가 있는 경우 저장
        if (transactionSummary != null && !transactionSummary.trim().isEmpty()) {

            String transactionTypeName = (String) transaction.get("transactionTypeName");
            AccountTransaction.TransactionType txnType = convertToTransactionType(transactionTypeName);

            String transactionDate = (String) transaction.get("transactionDate");
            String transactionTime = (String) transaction.get("transactionTime");
            LocalDateTime txnDateTime = parseTransactionDateTime(transactionDate, transactionTime);

            Long balance = Long.valueOf(String.valueOf(transaction.get("transactionBalance")));

            // 신용카드 거래인 경우 영어로 변환
            String memoToSave = convertCreditCardSummaryToEnglish(transactionSummary);

            AccountTransaction accountTransaction = AccountTransaction.builder()
                    .userAccount(userAccount)
                    .user(userAccount.getUser())
                    .acctTxntType(txnType)
                    .acctTxntBalance(balance)
                    .acctTxntUniqueNo(transactionUniqueNo)
                    .acctTxntCreatedAt(txnDateTime)
                    .acctTxntMemo(memoToSave)
                    .build();

            accountTransactionRepository.save(accountTransaction);
            log.info("거래 내역 저장: transactionUniqueNo={}, memo={}",
                    transactionUniqueNo, memoToSave);
        }
    }

    /**
     * 거래 유형명을 TransactionType enum으로 변환
     */
    private AccountTransaction.TransactionType convertToTransactionType(String transactionTypeName) {
        return switch (transactionTypeName) {
            case "입금" -> AccountTransaction.TransactionType.DEPOSIT;
            case "출금" -> AccountTransaction.TransactionType.WITHDRAWAL;
            case "입금(이체)" -> AccountTransaction.TransactionType.DEPOSIT_TRANSFER;
            case "출금(이체)" -> AccountTransaction.TransactionType.WITHDRAWAL_TRANSFER;
            default -> throw new IllegalArgumentException("Unknown transaction type: " + transactionTypeName);
        };
    }

    /**
     * 날짜와 시간을 LocalDateTime으로 변환
     */
    private LocalDateTime parseTransactionDateTime(String date, String time) {
        String dateTimeStr = date + time;
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("yyyyMMddHHmmss");
        return LocalDateTime.parse(dateTimeStr, formatter);
    }

    /**
     * 신용카드 거래 요약을 영어로 변환
     * 예: "(신용카드) : Hyundai Card X (202509월4주차) 카드출금"
     * -> "Credit Card Payment: Hyundai Card X (Sep 2025 Week 4)"
     */
    private String convertCreditCardSummaryToEnglish(String summary) {
        if (summary == null || summary.trim().isEmpty()) {
            return "";
        }

        if (!summary.contains("(신용카드)")) {
            return summary;
        }

        try {
            String processed = summary.replace("(신용카드)", "").trim();
            if (processed.startsWith(":")) {
                processed = processed.substring(1).trim();
            }

            processed = processed.replace("카드출금", "").trim();
            processed = convertKoreanDatePattern(processed);

            return "Credit Card Payment: " + processed;

        } catch (Exception e) {
            log.warn("신용카드 거래 요약 변환 실패: {}", summary, e);
            return "Credit Card Payment: " + summary.replace("(신용카드)", "")
                    .replace("카드출금", "").replace(":", "").trim();
        }
    }

    /**
     * 한국어 날짜 패턴을 영어로 변환
     * 예: "202509월4주차" -> "Sep 2025 Week 4"
     */
    private String convertKoreanDatePattern(String text) {
        String pattern = "(\\d{4})(\\d{2})월(\\d)주차";
        java.util.regex.Pattern p = java.util.regex.Pattern.compile(pattern);
        java.util.regex.Matcher m = p.matcher(text);

        if (m.find()) {
            String year = m.group(1);
            String month = m.group(2);
            String week = m.group(3);

            String monthName = getMonthName(Integer.parseInt(month));
            String replacement = monthName + " " + year + " Week " + week;

            return m.replaceFirst(replacement);
        }

        return text;
    }

    /**
     * 월 번호를 영어 약자로 변환
     */
    private String getMonthName(int month) {
        String[] months = {
                "Jan", "Feb", "Mar", "Apr", "May", "Jun",
                "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"
        };

        if (month >= 1 && month <= 12) {
            return months[month - 1];
        }

        return String.valueOf(month);
    }
}