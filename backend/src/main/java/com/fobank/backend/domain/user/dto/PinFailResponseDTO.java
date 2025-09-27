package com.fobank.backend.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

/**
 * PIN 실패 응답 DTO
 * - PIN 입력 실패 시 현재 실패 횟수 정보를 전달
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PinFailResponseDTO {

    @Schema(description = "현재까지 PIN 실패 횟수", example = "2")
    private Integer failCount;

    public static PinFailResponseDTO of(Integer failCount) {
        return PinFailResponseDTO.builder()
                .failCount(failCount)
                .build();
    }
}
