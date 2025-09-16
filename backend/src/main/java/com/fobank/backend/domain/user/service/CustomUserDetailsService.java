package com.fobank.backend.domain.user.service;

import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

//TODO: 체크
/**
 * CustomUserDetailsService
 * - Spring Security의 UserDetailsService를 구현
 * - JWT에서 추출한 userId를 기반으로 사용자 인증 처리
 */
@Service
@RequiredArgsConstructor
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    /**
     * loadUserByUsername
     * - 기본 UserDetailsService는 "username" 기준이지만,
     *   우리 프로젝트에서는 JWT subject에 userId를 담고 있으므로
     *   String userId → Long 변환 후 DB 조회.
     */
    @Override
    public UserDetails loadUserByUsername(String userId) throws UsernameNotFoundException {
        try {
            Long id = Long.valueOf(userId);
            User user = userRepository.findById(id)
                    .orElseThrow(() -> new UsernameNotFoundException("해당 ID의 사용자를 찾을 수 없습니다. id=" + userId));

            // User 엔티티 → UserDetails 변환
            return org.springframework.security.core.userdetails.User.builder()
                    .username(String.valueOf(user.getUserId())) // username에는 userId를 문자열로 세팅
                    .password(user.getPinHash()) // Spring Security 구조상 password가 필요 → PIN 해시 사용
                    .roles(user.getRole().name()) // Role.USER, Role.ADMIN
                    .accountLocked(user.getIsLocked()) // 계정 잠금 여부
                    .disabled(!user.getIsActive())     // 비활성 계정 여부
                    .build();

        } catch (NumberFormatException e) {
            throw new UsernameNotFoundException("잘못된 userId 형식: " + userId);
        }
    }
}
