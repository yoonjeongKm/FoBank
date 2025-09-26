package com.fobank.backend.domain.alienregistrationcard.dto;

import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ArcVerifyResponseDTO {
    private boolean matched; //진위여부
}
