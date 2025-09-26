package com.fobank.backend.common.response;


import lombok.AllArgsConstructor;
import lombok.Getter;
import org.springframework.http.HttpStatus;


@Getter
@AllArgsConstructor
public enum ErrorCode {
    //400 BAD REQUEST
    BAD_REQUEST(400, HttpStatus.BAD_REQUEST, "잘못된 접근입니다."),
    INVALID_PAGINATION(400, HttpStatus.BAD_REQUEST, "잘못된 페이지네이션 값입니다."),
    INVALID_RATE_FORMAT(400, HttpStatus.BAD_REQUEST, "잘못된 금리 필터 형식입니다."),
    RATE_INDEX_OUT_OF_RANGE(400, HttpStatus.BAD_REQUEST, "금리 필터 인덱스는 0~4 사이여야 합니다."),
    INVALID_BANK_CODE_FORMAT(400, HttpStatus.BAD_REQUEST, "은행 코드는 3자리 숫자여야 합니다."),
    INVALID_DATE_FORMAT(400, HttpStatus.BAD_REQUEST, "arcIssueDate는 yyyy-MM-dd 형식이어야 합니다."),
    INVALID_REQUEST_PARAM(400, HttpStatus.BAD_REQUEST, "잘못된 요청 파라미터입니다."),

    // 401 UNAUTHORIZED
    USER_NOT_AUTHENTICATED(401, HttpStatus.UNAUTHORIZED, "인증되지 않은 사용자입니다."),
    INVALID_PIN(401, HttpStatus.UNAUTHORIZED, "잘못된 PIN 코드입니다."),

    // JWT 관련 에러 코드
    INVALID_TOKEN(401, HttpStatus.UNAUTHORIZED, "유효하지 않은 토큰입니다."),
    EXPIRED_TOKEN(401, HttpStatus.UNAUTHORIZED, "만료된 토큰입니다."),
    INVALID_CREDENTIALS(401, HttpStatus.UNAUTHORIZED, "잘못된 인증 정보입니다."),

    // 403 FORBIDDEN
    ACCESS_DENIED(403, HttpStatus.FORBIDDEN, "접근 권한이 없습니다."),
    USER_DISABLED(403, HttpStatus.FORBIDDEN, "비활성화된 계정입니다."),
    USER_LOCKED(403, HttpStatus.FORBIDDEN, "잠긴 계정입니다."),

    //404 NOT FOUND
    NOT_FOUND(404, HttpStatus.NOT_FOUND, "해당 API를 찾을 수 없습니다."),
    NOTICE_NOT_FOUND(404, HttpStatus.NOT_FOUND, "존재하지 않는 공지사항입니다."),
    USER_NOT_FOUND(404, HttpStatus.NOT_FOUND, "사용자를 찾을 수 없습니다."),
    CARD_NOT_FOUND(404,HttpStatus.NOT_FOUND,"카드를 찾을 수 없습니다."),
    CARD_PRODUCT_NOT_FOUND(404,HttpStatus.NOT_FOUND,"카드 상품을 찾을 수 없습니다."),
    CARD_ISSUER_NOT_FOUND(404,HttpStatus.NOT_FOUND,"카드사를 찾을 수 없습니다."),
    CATEGORY_NOT_FOUND(404,HttpStatus.NOT_FOUND,"카테고리를 찾을 수 없습니다."),
    MERCHANT_NOT_FOUND(404,HttpStatus.NOT_FOUND,"가맹점을 찾을 수 없습니다."),
    CARD_TXNT_NOT_FOUND(404,HttpStatus.NOT_FOUND,"거래 내역을 찾을 수 없습니다."),
    ACCOUNT_PRODUCT_NOT_FOUND(404, HttpStatus.NOT_FOUND, "계좌 상품을 찾을 수 없습니다."),
    BANK_CODE_NOT_FOUND(404, HttpStatus.NOT_FOUND, "은행 코드를 찾을 수 없습니다."),
    ARC_NOT_FOUND(404, HttpStatus.NOT_FOUND, "외국인등록증 정보를 찾을 수 없습니다."),

    //405 METHOD NOT ALLOWED
    METHOD_NOT_ALLOWED(405, HttpStatus.METHOD_NOT_ALLOWED, "지원하지 않는 메소드입니다."),

    //429 TOO MANY REQUESTS
    TOO_MANY_REQUESTS(429, HttpStatus.TOO_MANY_REQUESTS, "요청 횟수를 초과하였습니다."),

    //500 INTERNAL SERVER ERROR
    INTERNAL_SERVER_ERROR(500, HttpStatus.INTERNAL_SERVER_ERROR, "서버 내부 오류입니다."),

    //회원가입 관련 에러코드
    //400 BAD REQUEST
    PHONE_AUTH_FAILED(400, HttpStatus.BAD_REQUEST, "사용자 sms 인증번호가 일치하지 않습니다."),
    PHONE_AUTH_EXPIRED(410, HttpStatus.GONE, "인증번호가 만료되었거나 존재하지 않습니다."),

    //409 CONFLICT
    USER_ALREADY_EXISTS(409, HttpStatus.CONFLICT, "이미 가입된 사용자입니다."),
    AGREEMENT_NOT_FOUND(409, HttpStatus.CONFLICT, "해당 약관을 찾을 수 없습니다."),
    EMAIL_ALREADY_EXISTS(409, HttpStatus.CONFLICT, "이미 사용 중인 이메일입니다."),
    INVALID_EMAIL_FORMAT(400, HttpStatus.BAD_REQUEST, "유효하지 않은 이메일 형식입니다."),
    // --- 회원가입 외부 API ---
    EXTERNAL_API_ERROR(502, HttpStatus.BAD_GATEWAY, "외부 API 연동 중 오류가 발생했습니다."),


    // 송금 관련 에러 추가
    ACCOUNT_NOT_FOUND(404, HttpStatus.NOT_FOUND, "계좌를 찾을 수 없습니다."),
    INSUFFICIENT_BALANCE(400, HttpStatus.BAD_REQUEST, "잔액이 부족합니다."),
    INVALID_ACCOUNT_NUMBER(400, HttpStatus.BAD_REQUEST, "유효하지 않은 계좌번호입니다."),
    TRANSFER_LIMIT_EXCEEDED(400, HttpStatus.BAD_REQUEST, "이체 한도를 초과했습니다."),
    SAME_ACCOUNT_TRANSFER(400, HttpStatus.BAD_REQUEST, "동일한 계좌로는 이체할 수 없습니다."),
    ACCOUNT_HOLDER_MISMATCH(400, HttpStatus.BAD_REQUEST, "예금주명이 일치하지 않습니다."),
    TRANSFER_FAILED(500, HttpStatus.INTERNAL_SERVER_ERROR, "송금 처리 중 오류가 발생했습니다."),


    API_KEY_INVALID(401, HttpStatus.UNAUTHORIZED, "API 키가 유효하지 않습니다."),
    USER_KEY_INVALID(401, HttpStatus.UNAUTHORIZED, "사용자 키가 유효하지 않습니다."),
    ACCOUNT_NOT_EXISTS(404, HttpStatus.NOT_FOUND, "계좌번호가 유효하지 않습니다."),
    HEADER_INVALID(400, HttpStatus.BAD_REQUEST, "요청 헤더가 유효하지 않습니다."),
    BANK_NOT_FOUND(404, HttpStatus.NOT_FOUND, "등록되지 않은 은행입니다."),
    BANK_ACCOUNT_MISMATCH(400, HttpStatus.BAD_REQUEST, "선택한 은행과 계좌번호가 일치하지 않습니다."),

    ACCOUNT_TYPE_NOT_FOUND(400, HttpStatus.BAD_REQUEST, "존재하지 않는 계좌 상품입니다."),
    ACCOUNT_CREATE_FAILED(500, HttpStatus.INTERNAL_SERVER_ERROR, "계좌 생성에 실패했습니다."),

    // QR 코드 생성 관련 에러 코드
    // 400 BAD REQUEST
    INVALID_MERCHANT_ID(400, HttpStatus.BAD_REQUEST, "가맹점 고유번호가 유효하지 않습니다."),
    INVALID_MERCHANT_NAME(400, HttpStatus.BAD_REQUEST, "가맹점명이 유효하지 않습니다."),
    INVALID_TRANSACTION_AMOUNT(400, HttpStatus.BAD_REQUEST, "거래 금액이 유효하지 않습니다."),

    // 500 INTERNAL SERVER ERROR
    QR_GENERATION_FAILED(500, HttpStatus.INTERNAL_SERVER_ERROR, "QR 코드 생성 중 오류가 발생했습니다."),

    // 회원정보 수정
    ALREADY_SAME_VALUE(409, HttpStatus.CONFLICT, "기존 값과 동일합니다."),
    PHONE_ALREADY_EXISTS(409, HttpStatus.CONFLICT, "이미 사용 중인 전화번호입니다."),

    // 400 BAD REQUEST or 500 INTERNAL SERVER ERROR 중 선택 가능
    PIN_RESET_FAILED(500, HttpStatus.INTERNAL_SERVER_ERROR, "PIN 재설정에 실패했습니다."),

    //회원 탈퇴
    USER_ALREADY_DELETED(409, HttpStatus.CONFLICT, "이미 탈퇴된 사용자입니다."),

    // ===================== 약관 관련 =====================
    USER_AGREEMENT_NOT_FOUND(404, HttpStatus.NOT_FOUND, "사용자의 약관 동의 내역을 찾을 수 없습니다."),
    USER_AGREEMENT_ALREADY_EXISTS(409, HttpStatus.CONFLICT, "이미 해당 약관에 대한 동의 내역이 존재합니다."),
    AGREEMENT_TYPE_INVALID(400, HttpStatus.BAD_REQUEST, "유효하지 않은 약관 타입입니다."),
    AGREEMENT_ALREADY_EXISTS(409, HttpStatus.CONFLICT, "이미 존재하는 약관 코드입니다."),
    AGREEMENT_CREATE_FAILED(500, HttpStatus.INTERNAL_SERVER_ERROR, "약관 생성에 실패했습니다."),

    // 423 Locked : 동시성 제어
    PAYMENT_CONCURRENTLY_IN_PROGRESS(423, HttpStatus.LOCKED, "다른 결제 요청과 충돌이 발생했습니다."),
    ;



    private final int code;
    private final HttpStatus httpStatus;
    private final String message;
}
