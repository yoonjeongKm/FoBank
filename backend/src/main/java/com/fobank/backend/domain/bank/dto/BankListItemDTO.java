package com.fobank.backend.domain.bank.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import org.springframework.stereotype.Service;

@Getter
@Service
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BankListItemDTO {
    private String bankNm;
    private String bankNmEn;
    private String bankCode;
    private String bankLogoUrl;
}
