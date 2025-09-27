package com.fobank.backend.common.exception;

import com.fobank.backend.common.response.ErrorCode;
import lombok.Getter;
import org.springframework.http.HttpStatus;

/**
 * 데이터를 포함할 수 있는 커스텀 예외 클래스
 */
@Getter
public class CustomExceptionWithData extends RuntimeException {
    private final ErrorCode errorCode;
    private final Object data;

    public CustomExceptionWithData(ErrorCode errorCode, Object data) {
        super(errorCode.getMessage());
        this.errorCode = errorCode;
        this.data = data;
    }

    public HttpStatus getHttpStatus() {
        return errorCode.getHttpStatus();
    }
}
