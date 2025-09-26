/**
 * 에러를 사용자 친화적인 메시지로 변환하는 유틸리티
 */

interface ErrorResponse {
  response?: {
    status?: number;
    data?: {
      message?: string;
      code?: string;
    };
  };
  message?: string;
}

/**
 * PIN 로그인 관련 에러를 사용자 친화적인 메시지로 변환
 */
export function getPinLoginErrorMessage(error: ErrorResponse): string {
  const status = error.response?.status;
  const serverMessage = error.response?.data?.message;
  const errorCode = error.response?.data?.code;

  switch (status) {
    case 400:
      if (serverMessage?.includes('PIN') || serverMessage?.includes('pin')) {
        return 'PIN 번호가 올바르지 않습니다.';
      }
      return '잘못된 요청입니다.';

    case 401:
      return 'PIN 번호를 다시 확인해주세요.';

    case 403:
      if (serverMessage?.includes('잠김') || serverMessage?.includes('lock')) {
        return 'PIN을 5번 이상 틀려 계정이 잠겼습니다.\n본인 인증을 통해 PIN을 재설정해주세요.';
      }
      return 'PIN 번호를 다시 확인해주세요.';

    case 404:
      // PIN 로그인에서 404는 보통 잘못된 PIN을 의미함
      if (serverMessage?.includes('사용자') || serverMessage?.includes('user')) {
        return 'PIN 번호를 다시 확인해주세요.';
      }
      return 'PIN 번호를 다시 확인해주세요.';

    case 429:
      return '너무 많은 시도를 했습니다.\n잠시 후 다시 시도해주세요.';

    case 500:
    case 502:
    case 503:
      return '서버에 문제가 발생했습니다.\n잠시 후 다시 시도해주세요.';

    default:
      // 서버에서 한국어 메시지를 보낸 경우 그대로 사용
      if (serverMessage && isKoreanMessage(serverMessage)) {
        return serverMessage;
      }
      
      // 일반적인 PIN 관련 에러 키워드 확인
      const pinErrorKeywords = [
        'pin', 'password', 'incorrect', 'wrong', 'invalid', 
        'mismatch', 'failed', 'authentication', 'unauthorized'
      ];
      
      const lowerMessage = serverMessage?.toLowerCase() || '';
      if (pinErrorKeywords.some(keyword => lowerMessage.includes(keyword))) {
        return 'PIN 번호를 다시 확인해주세요.';
      }

      return '로그인 중 오류가 발생했습니다.\n다시 시도해주세요.';
  }
}

/**
 * PIN 재설정 관련 에러를 사용자 친화적인 메시지로 변환
 */
export function getPinResetErrorMessage(error: ErrorResponse): string {
  const status = error.response?.status;
  const serverMessage = error.response?.data?.message;

  switch (status) {
    case 400:
      return 'PIN 재설정 요청이 올바르지 않습니다.';

    case 404:
      return '전화번호로 사용자를 찾을 수 없습니다.\n전화번호를 다시 확인해주세요.';

    case 403:
      return 'PIN 재설정 권한이 없습니다.';

    case 429:
      return '너무 많은 시도를 했습니다.\n잠시 후 다시 시도해주세요.';

    case 500:
    case 502:
    case 503:
      return '서버에 문제가 발생했습니다.\n잠시 후 다시 시도해주세요.';

    default:
      // 서버에서 한국어 메시지를 보낸 경우 그대로 사용
      if (serverMessage && isKoreanMessage(serverMessage)) {
        return serverMessage;
      }

      return 'PIN 재설정에 실패했습니다.\n다시 시도해주세요.';
  }
}

/**
 * 회원가입 관련 에러를 사용자 친화적인 메시지로 변환
 */
export function getSignupErrorMessage(error: ErrorResponse): string {
  const status = error.response?.status;
  const serverMessage = error.response?.data?.message;

  switch (status) {
    case 400:
      return '회원가입 정보가 올바르지 않습니다.';

    case 409:
      return '이미 가입된 사용자입니다.';

    case 429:
      return '너무 많은 시도를 했습니다.\n잠시 후 다시 시도해주세요.';

    case 500:
    case 502:
    case 503:
      return '서버에 문제가 발생했습니다.\n잠시 후 다시 시도해주세요.';

    default:
      // 서버에서 한국어 메시지를 보낸 경우 그대로 사용
      if (serverMessage && isKoreanMessage(serverMessage)) {
        return serverMessage;
      }

      return '회원가입 중 오류가 발생했습니다.\n다시 시도해주세요.';
  }
}

/**
 * 한국어 메시지인지 확인하는 헬퍼 함수
 */
function isKoreanMessage(message: string): boolean {
  // 한글 유니코드 범위: ㄱ-ㅎ (0x3131-0x318E), ㅏ-ㅣ (0x314F-0x3163), 가-힣 (0xAC00-0xD7AF)
  const koreanRegex = /[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/;
  return koreanRegex.test(message);
}
