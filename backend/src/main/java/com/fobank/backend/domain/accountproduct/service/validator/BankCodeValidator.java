package com.fobank.backend.domain.accountproduct.service.validator;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.domain.bank.entity.Bank;
import com.fobank.backend.domain.bank.repository.BankRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

@Component
@RequiredArgsConstructor
public class BankCodeValidator {
    private final BankRepository bankRepository;

    public void validateBankCodesExist(List<String> bankCodes) {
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
