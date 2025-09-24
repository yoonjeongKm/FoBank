package com.fobank.backend.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;

/**
 * 회원탈퇴 요청 DTO
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DeleteUserRequestDTO {

    @Schema(description = "6자리 PIN 코드", example = "123456", required = true)
    @NotBlank(message = "PIN 코드를 입력해야 합니다.")
    @Size(min = 6, max = 6, message = "PIN 코드는 6자리여야 합니다.")
    @Pattern(regexp = "^[0-9]{6}$", message = "PIN 코드는 숫자 6자리여야 합니다.")
    private String pinCode;
}
