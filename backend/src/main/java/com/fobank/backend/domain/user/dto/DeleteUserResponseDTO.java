package com.fobank.backend.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Getter
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class DeleteUserResponseDTO {

    @Schema(description = "탈퇴 일시", example = "2025-09-12T12:34:56")
    private LocalDateTime deletedAt;

    @Schema(description = "더미화된 사용자 정보")
    private UserMaskedDTO user;

    public static DeleteUserResponseDTO of(LocalDateTime deletedAt, UserMaskedDTO user) {
        return DeleteUserResponseDTO.builder()
                .deletedAt(deletedAt)
                .user(user)
                .build();
    }

}
