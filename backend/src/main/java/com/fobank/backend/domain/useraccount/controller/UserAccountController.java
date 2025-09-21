package com.fobank.backend.domain.useraccount.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.useraccount.dto.*;
import com.fobank.backend.domain.useraccount.service.UserAccountService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 사용자 계좌 관련 컨트롤러
 */
@RestController
@RequestMapping("/api/users/me/accounts")
@RequiredArgsConstructor
public class UserAccountController {

    private final UserAccountService userAccountService;

    /**
     * 사용자 연결 가능한 계좌 목록 조회
     * SSAFY OpenAPI에서 계좌 목록을 불러와 은행/상품 정보와 함께 반환합니다.
     *
     * @param user Spring Security 인증 사용자 (JWT 기반)
     * @return 사용자 계좌 목록 응답 DTO 리스트
     */
    @GetMapping("/available")
    public ResponseEntity<ApiResponseDTO<List<AvailableUserAccountResponseDTO>>> getAvailableAccounts(
            @AuthenticationPrincipal UserDetails user) {

        Long userId = Long.valueOf(user.getUsername());
        List<AvailableUserAccountResponseDTO> response = userAccountService.getAvailableAccounts(userId);

        return ResponseEntity
                .status(SuccessCode.USER_ACCOUNT_AVAILABLE.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.USER_ACCOUNT_AVAILABLE, response));
    }

    /**
     * SSAFY OpenAPI에서 계좌 목록을 조회하여
     * DB에 없는 계좌를 user_account 테이블에 등록합니다.
     *
     * @param user Spring Security 인증 사용자 (JWT 기반)
     * @return 등록된 계좌 개수
     */
    @PostMapping
    public ResponseEntity<ApiResponseDTO<RegisteredUserAccountResponseDTO>> registerUserAccounts(
            @AuthenticationPrincipal UserDetails user) {

        Long userId = Long.valueOf(user.getUsername());
        int registeredCount = userAccountService.registerUserAccounts(userId);

        RegisteredUserAccountResponseDTO responseDto =
                new RegisteredUserAccountResponseDTO(registeredCount);

        return ResponseEntity
                .status(SuccessCode.USER_ACCOUNT_REGISTERED.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.USER_ACCOUNT_REGISTERED, responseDto));
    }

    /**
     * 사용자 계좌 목록 조회
     * DB(user_account)에 등록된 계좌를 기준으로 조회합니다.
     * SSAFY OpenAPI에서 최신 잔액을 조회하여 반영합니다.
     * page, size 파라미터가 없으면 전체 계좌를 반환합니다.
     *
     * @param user Spring Security 인증 사용자 (JWT 기반)
     * @param page 페이지 번호(1-base, optional)
     * @param size 페이지 크기(optional)
     * @return 전체 계좌 목록 및 잔액 총합
     */
    @GetMapping
    public ResponseEntity<ApiResponseDTO<UserAccountListResponseDTO>> getUserAccounts(
            @AuthenticationPrincipal UserDetails user,
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size
    ) {
        Long userId = Long.valueOf(user.getUsername());
        UserAccountListResponseDTO response = userAccountService.getUserAccounts(userId, page, size);

        return ResponseEntity
                .status(SuccessCode.USER_ACCOUNT_LIST.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.USER_ACCOUNT_LIST, response));
    }


    /**
     * 계좌 상세 조회
     *
     * @param acctNo 계좌 번호
     * @param user   JWT 인증을 통해 SecurityContext에서 주입된 사용자 정보
     * @return 계좌 상세 정보 DTO
     */
    @GetMapping("/{acctNo}")
    public ResponseEntity<ApiResponseDTO<UserAccountDetailResponseDTO>> getUserAccountDetail(
            @PathVariable String acctNo,
            @AuthenticationPrincipal UserDetails user) {

        // JWT에서 추출된 userId
        Long userId = Long.valueOf(user.getUsername());

        // 서비스 호출
        UserAccountDetailResponseDTO response = userAccountService.getUserAccountDetail(userId, acctNo);

        // 성공 응답 반환
        return ResponseEntity
                .status(SuccessCode.GET_USER_ACCOUNT_DETAIL_SUCCESS.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.GET_USER_ACCOUNT_DETAIL_SUCCESS, response));
    }

    // UserAccountController.java에 추가할 메서드

    /**
     * 계좌 별칭 수정
     *
     * @param user JWT 인증을 통해 SecurityContext에서 주입된 사용자 정보
     * @param request 계좌 별칭 수정 요청 DTO
     * @return 계좌 별칭 수정 응답 DTO
     */
    @PatchMapping("/nickname")
    public ResponseEntity<ApiResponseDTO<UpdateAcctNickResponseDTO>> updateAcctNick(
            @AuthenticationPrincipal UserDetails user,
            @Valid @RequestBody UpdateAcctNickRequestDTO request) {

        // JWT에서 추출된 userId
        Long userId = Long.valueOf(user.getUsername());

        // 서비스 호출
        UpdateAcctNickResponseDTO response = userAccountService.updateAcctNick(userId, request);

        // 성공 응답 반환
        return ResponseEntity
                .status(SuccessCode.ACCT_NICK_UPDATE_SUCCESS.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.ACCT_NICK_UPDATE_SUCCESS, response));
    }
}
