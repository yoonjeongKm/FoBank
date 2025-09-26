package com.fobank.backend.domain.alienregistrationcard.dto;

import jakarta.validation.constraints.Pattern;
import lombok.*;

/**
 * 외국인등록증 진위여부 확인 요청 DTO
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ArcVerifyRequestDTO {
    private String arcNm; //외국인등록증 이름
    private String arcNo; //외국인등록증 번호 (암호화된 값)

    @Pattern(regexp = "^\\d{4}-\\d{2}-\\d{2}$", message = "arcIssueDate는 yyyy-MM-dd 형식이어야 합니다.")
    private String arcIssueDate; //외국인등록증 발급일 (YYYY-MM-DD)

    private String arcSerialNo; //외국인등록증 일련번호 (NULL 허용)
}
