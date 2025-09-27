package com.fobank.backend.common.exception;
import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.ErrorCode;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.NoHandlerFoundException;

@Slf4j
@RestControllerAdvice
@RequiredArgsConstructor
public class GlobalExceptionHandler {

//    @ExceptionHandler(value = {MethodArgumentNotValidException.class})
//    public ResponseEntity<ApiResponseDTO<?>> handlerMethodArgumentNotValidException(Exception e) {
//        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
//                .body(ApiResponseDTO.fail(ErrorCode.BAD_REQUEST));
//    }

    @ExceptionHandler(value = {MethodArgumentTypeMismatchException.class})
    public ResponseEntity<ApiResponseDTO<?>> handlerMethodArgumentTypeMismatchException(Exception e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponseDTO.fail(ErrorCode.BAD_REQUEST));
    }

    @ExceptionHandler(value = {HandlerMethodValidationException.class})
    public ResponseEntity<ApiResponseDTO<?>> handlerHandlerMethodValidationException(Exception e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponseDTO.fail(ErrorCode.BAD_REQUEST));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ApiResponseDTO<?>> handleMessageNotReadableException(HttpMessageNotReadableException e) {
        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponseDTO.fail(ErrorCode.BAD_REQUEST));
    }

    @ExceptionHandler(value = {NoHandlerFoundException.class})
    public ResponseEntity<ApiResponseDTO<?>> handleNoPageFoundException(Exception e) {
        return ResponseEntity.status(HttpStatus.NOT_FOUND)
                .body(ApiResponseDTO.fail(ErrorCode.NOT_FOUND));
    }

    @ExceptionHandler(value = {HttpRequestMethodNotSupportedException.class})
    public ResponseEntity<ApiResponseDTO<?>> handleMethodNotSupportedException(Exception e) {
        return ResponseEntity.status(HttpStatus.METHOD_NOT_ALLOWED)
                .body(ApiResponseDTO.fail(ErrorCode.METHOD_NOT_ALLOWED));
    }

    @ExceptionHandler(CustomExceptionWithData.class)
    public ResponseEntity<ApiResponseDTO<?>> handleCustomExceptionWithData(CustomExceptionWithData e) {
        return ResponseEntity.status(e.getHttpStatus())
                .body(ApiResponseDTO.<Object>builder()
                        .httpStatus(e.getErrorCode().getHttpStatus())
                        .status(e.getErrorCode().getCode())
                        .message(e.getErrorCode().getMessage())
                        .data(e.getData())
                        .build());
    }

    @ExceptionHandler(CustomException.class)
    public ResponseEntity<ApiResponseDTO<?>> handleCustomException(CustomException e) {
        return ResponseEntity.status(e.getHttpStatus())
                .body(ApiResponseDTO.fail(e.getErrorCode()));
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<ApiResponseDTO<?>> handlerException(Exception e) throws Exception {
        if (e.getClass().getName().contains("springdoc") ||
                e.getClass().getName().contains("swagger") ||
                e instanceof org.springframework.web.servlet.resource.NoResourceFoundException) {
            throw e;
        }
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body(ApiResponseDTO.fail(ErrorCode.INTERNAL_SERVER_ERROR));
    }

    /**
     * Valid 오류 메시지 전달 */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiResponseDTO<?>> handleMethodArgumentNotValidException(MethodArgumentNotValidException e) {
        // 첫 번째 오류 메시지 가져오기
        String errorMessage = e.getBindingResult().getAllErrors().get(0).getDefaultMessage();

        return ResponseEntity.status(HttpStatus.BAD_REQUEST)
                .body(ApiResponseDTO.fail(ErrorCode.BAD_REQUEST, errorMessage));
    }
}

