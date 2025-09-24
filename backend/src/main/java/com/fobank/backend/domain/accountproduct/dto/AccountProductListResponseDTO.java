package com.fobank.backend.domain.accountproduct.dto;

import lombok.*;

import java.util.List;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AccountProductListResponseDTO {
    private int page;
    private int size;
    private Long total;
    private List<AccountProductListItemDTO> acctPrdList;
}
