package com.fobank.backend.domain.user.service;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

/**
 * - UserDetailsService(스프링 시큐리티에서 사용자 정보를 로드하는 인터페이스)
 * - JWT에서 추출한 userId를 기반으로 사용자 인증 처리
 * - JWT 인증 후 실제 사용자 정보를 로드해 SecurityContext에 올림
 */
@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    /**
     *  기존 제공 메서드는 name으로 찾지만
     *  fobank는 JWT subject에 userId를 담고 있기 때문에 String userId → Long 변환 후 DB 조회
     */
    @Override
    public UserDetails loadUserByUsername(String userId) throws UsernameNotFoundException {
        try {
            Long id = Long.valueOf(userId);
            User user = userRepository.findById(id) // user id를 통해 유저 정보 조회
                    .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

            // User 엔티티 → UserDetails 객체로 변환
            return org.springframework.security.core.userdetails.User.builder()
                    .username(String.valueOf(user.getUserId())) // username에는 userId를 문자열로 세팅
                    .password(user.getPinHash()) // PIN 해시
                    .roles(user.getRole().name()) // Role.USER, Role.ADMIN
//                    .authorities(user.getRole().name())
                    .accountLocked(user.getIsLocked()) // 계정 잠금 여부
                    .disabled(!user.getIsActive())     // 비활성 계정 여부
                    .build();

        } catch (NumberFormatException e) { // user id 숫자 변환 x, 잘못된 토큰 들어왔을때
            throw new CustomException(ErrorCode.INVALID_TOKEN);
        }
    }
}
