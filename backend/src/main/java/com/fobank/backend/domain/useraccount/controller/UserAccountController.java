package com.fobank.backend.domain.useraccount.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.transaction.dto.TransactionDetailResponseDTO;
import com.fobank.backend.domain.transaction.dto.TransactionListResponseDTO;
import com.fobank.backend.domain.useraccount.dto.*;
import com.fobank.backend.domain.useraccount.service.UserAccountService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Pattern;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * 사용자 계좌 관련 컨트롤러
 */
@Tag(name = "사용자 계좌", description = "사용자 계좌 등록, 조회, 관리 관련 API")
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
    @Operation(
            summary = "연결 가능한 계좌 목록 조회",
            description = "SSAFY OpenAPI에서 계좌 목록을 불러와 은행/상품 정보와 함께 반환합니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @GetMapping("/available")
    public ResponseEntity<ApiResponseDTO<List<AvailableUserAccountResponseDTO>>> getAvailableAccounts(
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails user) {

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
    @Operation(
            summary = "사용자 계좌 등록",
            description = "SSAFY OpenAPI에서 계좌 목록을 조회하여 DB에 없는 계좌를 user_account 테이블에 등록합니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @PostMapping
    public ResponseEntity<ApiResponseDTO<RegisteredUserAccountResponseDTO>> registerUserAccounts(
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails user) {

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
    @Operation(
            summary = "사용자 계좌 목록 조회",
            description = "DB에 등록된 계좌를 기준으로 조회하며, SSAFY OpenAPI에서 최신 잔액을 조회하여 반영합니다. page, size 파라미터가 없으면 전체 계좌를 반환합니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @GetMapping
    public ResponseEntity<ApiResponseDTO<UserAccountListResponseDTO>> getUserAccounts(
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails user,
            @Parameter(description = "페이지 번호 (1부터 시작, 없으면 전체 조회)", example = "1")
            @RequestParam(required = false) Integer page,
            @Parameter(description = "페이지 크기 (없으면 전체 조회)", example = "10")
            @RequestParam(required = false) Integer size,
            @Parameter(description = "제외할 계좌번호 (송금 시 출금 계좌 제외용)", example = "001-1234-5678")
            @RequestParam(required = false) String excludeAcctNo
    ) {
        Long userId = Long.valueOf(user.getUsername());
        UserAccountListResponseDTO response = userAccountService.getUserAccounts(userId, page, size, excludeAcctNo);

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
    @Operation(
            summary = "계좌 상세 조회",
            description = "특정 계좌의 상세 정보를 조회합니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @GetMapping("/{acctNo}")
    public ResponseEntity<ApiResponseDTO<UserAccountDetailResponseDTO>> getUserAccountDetail(
            @Parameter(description = "계좌번호", required = true, example = "001617464838792")
            @PathVariable String acctNo,
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails user) {

        // JWT에서 추출된 userId
        Long userId = Long.valueOf(user.getUsername());

        // 서비스 호출
        UserAccountDetailResponseDTO response = userAccountService.getUserAccountDetail(userId, acctNo);

        // 성공 응답 반환
        return ResponseEntity
                .status(SuccessCode.GET_USER_ACCOUNT_DETAIL_SUCCESS.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.GET_USER_ACCOUNT_DETAIL_SUCCESS, response));
    }

    /**
     * 계좌 별칭 수정
     *
     * @param user JWT 인증을 통해 SecurityContext에서 주입된 사용자 정보
     * @param request 계좌 별칭 수정 요청 DTO
     * @return 계좌 별칭 수정 응답 DTO
     */
    @Operation(
            summary = "계좌 별칭 수정",
            description = "사용자 계좌의 별칭을 수정합니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @PatchMapping("/nickname")
    public ResponseEntity<ApiResponseDTO<UpdateAcctNickResponseDTO>> updateAcctNick(
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails user,
            @Parameter(description = "계좌 별칭 수정 요청 정보", required = true)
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

    /**
     * 계좌 거래 내역 조회
     *
     * @param user JWT 인증을 통해 SecurityContext에서 주입된 사용자 정보
     * @param acctNo 계좌번호 (Path Variable)
     * @param startDate 조회 시작일자 (YYYYMMDD)
     * @param endDate 조회 종료일자 (YYYYMMDD)
     * @param type 거래 유형 (ALL, DEPOSIT, WITHDRAWAL)
     * @param page 페이지 번호 (0 또는 null이면 페이징 안함)
     * @param size 페이지 크기 (0 또는 null이면 전체 조회)
     * @param orderByType 정렬 순서 (ASC, DESC)
     * @return 거래 내역 조회 응답 DTO
     */
    @Operation(
            summary = "계좌 거래내역 조회",
            description = "본인 계좌의 거래내역을 조회합니다. 페이징 또는 전체 조회가 가능합니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @GetMapping("/{acctNo}/transactions")
    public ResponseEntity<ApiResponseDTO<TransactionListResponseDTO>> getTransactionHistory(
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails user,

            @Parameter(description = "계좌번호", required = true, example = "001617464838792")
            @PathVariable String acctNo,

            @Parameter(description = "조회 시작일자 (YYYYMMDD 형식, 미입력시 20250901부터)", example = "20240901")
            @RequestParam(required = false)
            @Pattern(regexp = "^\\d{8}$", message = "시작일자는 YYYYMMDD 형식이어야 합니다.")
            String startDate,

            @Parameter(description = "조회 종료일자 (YYYYMMDD 형식, 미입력시 오늘)", example = "20240930")
            @RequestParam(required = false)
            @Pattern(regexp = "^\\d{8}$", message = "종료일자는 YYYYMMDD 형식이어야 합니다.")
            String endDate,

            @Parameter(
                    description = "거래 유형",
                    example = "ALL",
                    schema = @Schema(allowableValues = {"ALL", "DEPOSIT", "WITHDRAWAL"})
            )
            @RequestParam(defaultValue = "ALL")
            @Pattern(regexp = "^(ALL|DEPOSIT|WITHDRAWAL)$", message = "거래 유형은 ALL, DEPOSIT, WITHDRAWAL 중 하나여야 합니다.")
            String type,

            @Parameter(description = "페이지 번호 (1부터 시작, null 또는 0이면 전체 조회)", example = "1")
            @RequestParam(required = false)
            Integer page,

            @Parameter(description = "페이지 크기 (null 또는 0이면 전체 조회)", example = "20")
            @RequestParam(required = false)
            Integer size,

            @Parameter(
                    description = "정렬 순서",
                    example = "DESC",
                    schema = @Schema(allowableValues = {"ASC", "DESC"})
            )
            @RequestParam(defaultValue = "DESC")
            @Pattern(regexp = "^(ASC|DESC)$", message = "정렬 순서는 ASC 또는 DESC여야 합니다.")
            String orderByType) {

        // JWT에서 추출된 userId
        Long userId = Long.valueOf(user.getUsername());

        TransactionListResponseDTO response = userAccountService.getTransactionHistory(
                userId, acctNo, startDate, endDate, type, page, size, orderByType);

        return ResponseEntity
                .status(SuccessCode.TRANSACTION_HISTORY_SUCCESS.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.TRANSACTION_HISTORY_SUCCESS, response));
    }

    /**
     * 거래 내역 상세 조회
     *
     * @param user JWT 인증을 통해 SecurityContext에서 주입된 사용자 정보
     * @param acctNo 계좌번호 (Path Variable)
     * @param transactionUniqueNo 거래 고유번호 (Path Variable)
     * @return 거래 내역 상세 조회 응답 DTO
     */
    @Operation(
            summary = "거래 내역 상세 조회",
            description = "특정 거래의 상세 정보를 조회합니다. 입출금처 정보와 거래 상세 내용을 포함합니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @GetMapping("/{acctNo}/transactions/{transactionUniqueNo}")
    public ResponseEntity<ApiResponseDTO<TransactionDetailResponseDTO>> getTransactionDetail(
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails user,

            @Parameter(description = "계좌번호", required = true, example = "001617464838792")
            @PathVariable String acctNo,

            @Parameter(description = "거래 고유번호", required = true, example = "61")
            @PathVariable Long transactionUniqueNo) {

        // JWT에서 추출된 userId
        Long userId = Long.valueOf(user.getUsername());

        TransactionDetailResponseDTO response = userAccountService.getTransactionDetail(
                userId, acctNo, transactionUniqueNo);

        return ResponseEntity
                .status(SuccessCode.TRANSACTION_DETAIL_SUCCESS.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.TRANSACTION_DETAIL_SUCCESS, response));
    }

    /**
     * 계좌 연결 해제 (앱에서만 해제, 실제 계좌는 유지)
     *
     * @param user JWT 인증을 통해 SecurityContext에서 주입된 사용자 정보
     * @param acctNo 연결 해제할 계좌번호
     * @return 연결 해제 응답 DTO
     */
    @Operation(
            summary = "계좌 연결 해제",
            description = "앱에서 계좌 연결을 해제합니다. 실제 계좌는 삭제되지 않으며, 기존 거래 내역은 유지됩니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @DeleteMapping("/{acctNo}")
    public ResponseEntity<ApiResponseDTO<DisconnectAccountResponseDTO>> disconnectAccount(
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails user,
            @Parameter(description = "연결 해제할 계좌번호", required = true, example = "001617464838792")
            @PathVariable String acctNo) {

        // JWT에서 추출된 userId
        Long userId = Long.valueOf(user.getUsername());

        // 서비스 호출
        DisconnectAccountResponseDTO response = userAccountService.disconnectAccount(userId, acctNo);

        // 성공 응답 반환
        return ResponseEntity
                .status(SuccessCode.ACCOUNT_DISCONNECT_SUCCESS.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.ACCOUNT_DISCONNECT_SUCCESS, response));
    }


    /**
     * 계좌 생성 (SSAFY OpenAPI 호출)
     *
     * @param user JWT 인증을 통해 SecurityContext에서 주입된 사용자 정보
     * @param request 계좌 생성 요청 DTO
     * @return 계좌 생성 응답 DTO
     */
    @Operation(
            summary = "계좌 생성",
            description = "SSAFY OpenAPI를 통해 새로운 계좌를 생성합니다. 생성된 계좌는 별도의 등록 API를 통해 앱에 연결해야 합니다.",
            security = @SecurityRequirement(name = "bearerAuth")
    )
    @PostMapping("/create")
    public ResponseEntity<ApiResponseDTO<CreateAccountResponseDTO>> createAccount(
            @Parameter(hidden = true) @AuthenticationPrincipal UserDetails user,
            @Parameter(description = "계좌 생성 요청 정보", required = true)
            @Valid @RequestBody CreateAccountRequestDTO request) {

        // JWT에서 추출된 userId
        Long userId = Long.valueOf(user.getUsername());

        // 서비스 호출
        CreateAccountResponseDTO response = userAccountService.createAccount(userId, request);

        // 성공 응답 반환
        return ResponseEntity
                .status(SuccessCode.ACCOUNT_CREATE_SUCCESS.getHttpStatus())
                .body(ApiResponseDTO.success(SuccessCode.ACCOUNT_CREATE_SUCCESS, response));
    }


}