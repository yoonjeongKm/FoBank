package com.fobank.backend.common.response;

import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.http.HttpStatus;

@Getter
@AllArgsConstructor
public enum SuccessCode {

    //200 OK
    MEDIA_UPLOAD_SUCCESS(200,HttpStatus.OK,"서버에 성공적으로 저장되었습니다."),
    USER_ACCOUNT_AVAILABLE(200, HttpStatus.OK, "등록 가능한 사용자 계좌 목록을 정상적으로 불러왔습니다."),
    USER_ACCOUNT_REGISTERED(200, HttpStatus.OK, "전체 계좌가 정상적으로 등록되었습니다."),
    NOTICE_LIST_RETRIEVED(200, HttpStatus.OK, "공지사항 목록을 성공적으로 불러왔습니다."),
    NOTICE_DETAIL_RETRIEVED(200, HttpStatus.OK, "공지사항 상세 내용을 성공적으로 불러왔습니다."),
    NOTICE_DELETED(200, HttpStatus.OK, "공지글이 삭제되었습니다."),
    CARD_PRODUCT(200,HttpStatus.OK, "카드 상품 목록을 정상적으로 불러왔습니다."),
    CARD_PRODUCT_DETAIL(200,HttpStatus.OK, "카드 상품 상세 정보를 정상적으로 불러왔습니다."),
    USER_CARD_AVAILABLE(200, HttpStatus.OK, "등록 가능 카드 목록 정보를 정상적으로 불러왔습니다."),
    USER_CARD_LIST(200,HttpStatus.OK,"사용자 카드 목록을 정상적으로 불러왔습니다."),
    USER_ACCOUNT_LIST(200,HttpStatus.OK, "사용자 계좌 목록 조회 성공"),
    GET_USER_ACCOUNT_DETAIL_SUCCESS(200, HttpStatus.OK,"계좌 상세 조회 성공"),
    USER_CARD_DETAIL(200,HttpStatus.OK,"사용자 카드 상세 조회 성공"),
    USER_CARD_TXNT_LIST(200,HttpStatus.OK,"사용자 카드 사용 내역 목록 조회 성공"),
    USER_CARD_TXNT_DETAIL(200,HttpStatus.OK,"사용자 카드 사용 내역 상세 조회 성공"),
    ACCOUNT_PRODUCT_DETAIL_RETRIEVED(200, HttpStatus.OK, "계좌 상품 상세 정보를 성공적으로 불러왔습니다."),
    ARC_VERIFIED(200, HttpStatus.OK, "외국인등록증 진위여부 확인이 완료되었습니다."),

    BANK_LIST_RETRIEVED(200, HttpStatus.OK, "은행 목록을 성공적으로 불러왔습니다."),
    ACCOUNT_PRODUCT_LIST_RETRIEVED(200, HttpStatus.OK, "계좌 상품 목록을 성공적으로 불러왔습니다."),

    TRANSFER_SUCCESS(200, HttpStatus.OK, "송금이 완료되었습니다."),

    SMS_SENT(200, HttpStatus.OK, "인증 문자가 성공적으로 발송되었습니다."),
    SMS_VERIFIED(200, HttpStatus.OK, "휴대폰 번호 인증이 완료되었습니다."),

    // 계좌 예금주 조회 관련 추가
    ACCOUNT_HOLDER_INQUIRY_SUCCESS(200, HttpStatus.OK, "계좌 예금주 조회 성공"),


    // 계좌 별칭 수정 관련
    ACCT_NICK_UPDATE_SUCCESS(200, HttpStatus.OK, "계좌 별칭이 성공적으로 수정되었습니다."),

    // 계좌 입금/출금 관련
    DEPOSIT_SUCCESS(200, HttpStatus.OK, "입금이 완료되었습니다."),
    WITHDRAWAL_SUCCESS(200, HttpStatus.OK, "출금이 완료되었습니다."),

    //계좌 거래내역 관련
    TRANSACTION_HISTORY_SUCCESS(200, HttpStatus.OK, "계좌 거래내역 목록 조회 성공"),
    TRANSACTION_DETAIL_SUCCESS(200, HttpStatus.OK, "거래 내역 상세 조회 성공"),

    //계좌 생성 관련
    ACCOUNT_CREATE_SUCCESS(201, HttpStatus.CREATED, "계좌가 성공적으로 생성되었습니다."),

    // 계좌 연동 해제 관련
    ACCOUNT_DISCONNECT_SUCCESS(200, HttpStatus.OK, "계좌 연결 해제 성공"),

    // QR 코드 생성 관련
    QR_GENERATION_SUCCESS(200, HttpStatus.OK, "결제용 QR 코드가 성공적으로 생성되었습니다."),

    //201 CREATED
    UPLOAD_URL_CREATED(201,HttpStatus.CREATED , "업로드 경로가 생성되었습니다."),
    ACCOUNT_PRODUCT_CREATED(201, HttpStatus.CREATED , "계좌 상품이 성공적으로 등록되었습니다."),
    CARD_PRODUCT_CREATED(201,HttpStatus.CREATED,"카드 상품이 성공적으로 등록되었습니다."),
    USER_CARD_REGISTERED(201,HttpStatus.CREATED,"유저 카드가 성공적으로 등록되었습니다."),
    USER_CARD_CREATED(201,HttpStatus.CREATED,"유저 카드가 성공적으로 생성되었습니다."),
    USER_CARD_PAYMENT_CREATED(201,HttpStatus.CREATED,"유저 카드 결제가 성공적으로 생성되었습니다."),


    // 회원가입 관련
    USER_SIGNUP_SUCCESS(201, HttpStatus.CREATED, "회원가입이 완료되었습니다."),
    EMAIL_AVAILABLE(200, HttpStatus.OK, "사용 가능한 이메일입니다."),
    // --- 회원가입 외부 API ---
    EXTERNAL_API_SUCCESS(200, HttpStatus.OK, "외부 API 연동이 성공했습니다."),

    //핀 로그인 관련
    PIN_AUTH_SUCCESS(200, HttpStatus.OK, "PIN 코드 인증 성공"),

    // 리프레시 토큰 재발급 관련
    TOKEN_REFRESH_SUCCESS(200, HttpStatus.OK, "ACCESS 토큰이 재발급되었습니다."),

    //로그아웃
    USER_LOGOUT_SUCCESS(200, HttpStatus.OK, "로그아웃이 완료되었습니다."),
    USER_ALREADY_LOGGED_OUT(200, HttpStatus.OK, "이미 로그아웃된 사용자입니다."),
    
    //회원정보 수정
    USER_UPDATE_SUCCESS(200, HttpStatus.OK, "회원정보가 성공적으로 수정되었습니다."),
    
    //pin 재설정
    USER_PIN_RESET_SUCCESS(200, HttpStatus.OK, "PIN이 성공적으로 재설정되었습니다."),
    USER_PIN_UNLOCK_AND_RESET_SUCCESS(200, HttpStatus.OK, "계정 잠금이 해제되고 새 PIN이 등록되었습니다."),

    //회원탈퇴
    USER_DELETE_SUCCESS(200, HttpStatus.OK, "회원탈퇴가 완료되었습니다."),

    // ===================== 약관 관련 =====================
    AGREEMENT_FETCH_SUCCESS(200, HttpStatus.OK, "약관 목록 조회가 완료되었습니다."),
    USER_AGREEMENT_SAVE_SUCCESS(200, HttpStatus.OK, "사용자 약관 동의가 저장되었습니다."),
    USER_AGREEMENT_FETCH_SUCCESS(200, HttpStatus.OK, "사용자 약관 동의 조회가 완료되었습니다."),
    AGREEMENT_CREATE_SUCCESS(201, HttpStatus.CREATED, "약관이 성공적으로 등록되었습니다."),

    // 회원정보 조회
    USER_INFO_FETCH_SUCCESS(200, HttpStatus.OK, "회원 정보 조회 성공"),
    ;



    private final int code;
    private final HttpStatus httpStatus;
    private final String message;
}