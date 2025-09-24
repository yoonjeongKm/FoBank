package com.fobank.backend.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.*;

import java.util.Map;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class UpdateUserResponseDTO {

    @Schema(description = "수정 일시", example = "2025-09-12T13:30:00")
    private String updatedAt;

    @Schema(
            description = "변경된 항목 (key-value 형태)",
            example = "{ \"phoneNo\": \"01098765432\" }"
    )
    private Map<String, Object> updatedFields;

}

