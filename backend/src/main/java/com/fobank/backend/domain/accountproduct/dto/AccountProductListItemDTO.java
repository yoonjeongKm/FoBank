package com.fobank.backend.domain.accountproduct.dto;

import com.fobank.backend.domain.bank.dto.BankListItemDTO;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AccountProductListItemDTO {
    private Long acctPrdId;
    private String acctPrdUniqueNo;
    private String acctPrdNm;
    private String acctPrdNmEn;
    private String basisInterRate;
    private String maxInterRate;
    private BankListItemDTO bank;
}
