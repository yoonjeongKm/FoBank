package com.fobank.backend.domain.auth.model;

import lombok.*;

import java.time.LocalDateTime;

/**영속 DB 아니고 임시 저장소이므로 model 패키지 따로
 * 핸드폰 인증 시 핸드폰 번호, 인증 여부, 인증 제한 시간 임시 저장
 */
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PhoneAuthSession {

    private String phoneNo; //핸드폰 번호
    private boolean verified; //인증 여부

}
