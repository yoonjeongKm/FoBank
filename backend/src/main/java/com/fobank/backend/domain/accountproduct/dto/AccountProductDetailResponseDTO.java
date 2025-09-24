package com.fobank.backend.domain.accountproduct.dto;

import com.fobank.backend.domain.bank.dto.BankListItemDTO;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AccountProductDetailResponseDTO {
    private Long acctPrdId;
    private String acctNm;
    private String basisInterRate;
    private String maxInterRate;
    private String acctPrdInterRateDscrpt;
    private String eligibilityCriteria;
    private String acctCreateUrl;
    private BankListItemDTO bank;
}
