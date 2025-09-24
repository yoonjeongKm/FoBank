package com.fobank.backend.domain.bank.service;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.domain.bank.dto.BankListItemDTO;
import com.fobank.backend.domain.bank.repository.BankRepository;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
@RequiredArgsConstructor
public class BankService {
    private final BankRepository bankRepository;
    private final UserRepository userRepository;

    @Transactional(readOnly = true)
    public List<BankListItemDTO> getAllBanks(Long userId) {
        // 사용자 검증
        userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        return bankRepository.findAllByOrderByBankCodeAsc().stream()
                .map(bank -> BankListItemDTO.builder()
                        .bankNm(bank.getBankNm())
                        .bankNmEn(bank.getBankNmEn())
                        .bankCode(bank.getBankCode())
                        .bankLogoUrl(bank.getBankLogoUrl())
                        .build())
                .toList();
    }
}
