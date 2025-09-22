package com.fobank.backend.domain.user.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;
import lombok.*;

/**
 * PIN 인증 요청 DTO
 * - 클라이언트에서 입력한 6자리 숫자 PIN을 전달
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PinAuthRequestDTO {

    @Schema(description = "6자리 숫자 PIN 코드", example = "123456")
    @NotBlank(message = "PIN 코드는 필수 값입니다.")
    @Size(min = 6, max = 6, message = "PIN 코드는 6자리여야 합니다.")
    @Pattern(regexp = "^[0-9]{6}$", message = "PIN 코드는 숫자 6자리여야 합니다.")
    private String pinCode;

    @Schema(description = "휴대폰 인증 성공 후 발급된 Redis tempKey (JWT가 없을 경우 필수)", example = "abcd-efgh-1234")
    private String tempKey;
}
