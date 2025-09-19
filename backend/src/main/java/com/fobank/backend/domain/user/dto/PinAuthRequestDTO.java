package com.fobank.backend.domain.user.dto;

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

    @NotBlank(message = "PIN 코드는 필수 값입니다.")
    @Size(min = 6, max = 6, message = "PIN 코드는 6자리여야 합니다.")
    @Pattern(regexp = "^[0-9]{6}$", message = "PIN 코드는 숫자 6자리여야 합니다.")
    private String pinCode;


    /** 휴대폰 인증 성공 후 발급된 Redis tempKey (JWT 없을 경우 필수) */
    private String tempKey;

}
