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
 * PIN 로그인 관련 에러를 사용자 친화적인 메시지로 변환 (영어)
 */
export function getPinLoginErrorMessage(error: ErrorResponse): string {
  const status = error.response?.status;
  const serverMessage = error.response?.data?.message;
  const errorCode = error.response?.data?.code;

  // 먼저 서버 메시지가 한국어인 경우 영어로 번역
  if (serverMessage && isKoreanMessage(serverMessage)) {
    const translatedMessage = translateKoreanToEnglish(serverMessage);
    if (translatedMessage !== 'An error occurred. Please try again.') {
      return translatedMessage; // 번역이 성공한 경우
    }
  }

  switch (status) {
    case 400:
      if (serverMessage?.includes('PIN') || serverMessage?.includes('pin')) {
        return 'Incorrect PIN. Please try again.';
      }
      return 'Invalid request.';

    case 401:
      return 'Incorrect PIN. Please try again.';

    case 403:
      // 403은 USER_LOCKED 에러 - 계정 잠김 상태
      if (serverMessage?.includes('잠김') || serverMessage?.includes('lock') || 
          serverMessage?.includes('잠긴') || serverMessage?.includes('USER_LOCKED')) {
        return 'Account locked due to 5 incorrect PIN attempts.\nPlease reset your PIN through phone verification.';
      }
      // 일반적인 403은 계정 잠금으로 처리
      return 'Account locked due to 5 incorrect PIN attempts.\nPlease reset your PIN through phone verification.';

    case 404:
      // PIN 로그인에서 404는 보통 잘못된 PIN을 의미함
      if (serverMessage?.includes('사용자') || serverMessage?.includes('user')) {
        return 'Incorrect PIN. Please try again.';
      }
      return 'Incorrect PIN. Please try again.';

    case 429:
      return 'Too many attempts.\nPlease try again later.';

    case 500:
    case 502:
    case 503:
      return 'Server error occurred.\nPlease try again later.';

    default:
      // 일반적인 PIN 관련 에러 키워드 확인
      const pinErrorKeywords = [
        'pin', 'password', 'incorrect', 'wrong', 'invalid', 
        'mismatch', 'failed', 'authentication', 'unauthorized'
      ];
      
      const lowerMessage = serverMessage?.toLowerCase() || '';
      if (pinErrorKeywords.some(keyword => lowerMessage.includes(keyword))) {
        return 'Incorrect PIN. Please try again.';
      }

      return 'Login failed.\nPlease try again.';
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
 * 회원가입 관련 에러를 사용자 친화적인 메시지로 변환 (영어)
 */
export function getSignupErrorMessage(error: ErrorResponse): string {
  const status = error.response?.status;
  const serverMessage = error.response?.data?.message;

  switch (status) {
    case 400:
      // 백엔드 메시지를 영어로 번역
      if (serverMessage) {
        const translatedMessage = translateKoreanToEnglish(serverMessage);
        return translatedMessage;
      }
      return 'Invalid signup information.';

    case 409:
      return 'User already exists.';

    case 429:
      return 'Too many attempts.\nPlease try again later.';

    case 500:
    case 502:
    case 503:
      return 'Server error occurred.\nPlease try again later.';

    default:
      // 백엔드 메시지가 있으면 영어로 번역해서 사용
      if (serverMessage) {
        const translatedMessage = translateKoreanToEnglish(serverMessage);
        return translatedMessage;
      }

      return 'An error occurred during signup.\nPlease try again.';
  }
}

/**
 * 한국어 에러 메시지를 영어로 번역하는 함수
 */
function translateKoreanToEnglish(koreanMessage: string): string {
  console.log('🌐 번역 전 한국어 메시지:', koreanMessage);

  // 회원가입 관련 에러 메시지 번역 맵
  const translations: Record<string, string> = {
    // SMS 인증 관련
    '사용자 sms 인증번호가 일치하지 않습니다': 'Phone verification failed. Please complete phone verification again.',
    '인증번호가 일치하지 않습니다': 'Verification code does not match.',
    '인증번호가 만료되었습니다': 'Verification code has expired.',
    '인증 시간이 만료되었습니다': 'Verification time has expired.',
    'sms 인증번호가 틀렸습니다': 'SMS verification code is incorrect.',
    'Redis에서 인증 정보를 찾을 수 없습니다': 'Phone verification has expired. Please verify your phone number again.',
    '휴대폰 인증이 만료되었습니다': 'Phone verification has expired. Please verify your phone number again.',
    
    // PIN 로그인 관련
    'PIN 번호가 올바르지 않습니다': 'Incorrect PIN. Please try again.',
    'PIN 번호를 다시 확인해주세요': 'Incorrect PIN. Please try again.',
    '비밀번호가 틀렸습니다': 'Incorrect PIN. Please try again.',
    '잘못된 PIN입니다': 'Incorrect PIN. Please try again.',
    'PIN이 일치하지 않습니다': 'Incorrect PIN. Please try again.',
    '핀번호가 올바르지 않습니다': 'Incorrect PIN. Please try again.',
    '핀번호를 다시 확인해주세요': 'Incorrect PIN. Please try again.',
    '사용자를 찾을 수 없습니다': 'Incorrect PIN. Please try again.',
    
    // 계정 잠금 관련
    'PIN을 5번 이상 틀려 계정이 잠겼습니다': 'Account locked due to 5 incorrect PIN attempts.\nPlease reset your PIN through phone verification.',
    '계정이 잠겼습니다': 'Account locked due to 5 incorrect PIN attempts.\nPlease reset your PIN through phone verification.',
    '잠긴 계정입니다': 'Account locked due to 5 incorrect PIN attempts.\nPlease reset your PIN through phone verification.',
    'USER_LOCKED': 'Account locked due to 5 incorrect PIN attempts.\nPlease reset your PIN through phone verification.',
    '잠김': 'Account locked due to 5 incorrect PIN attempts.\nPlease reset your PIN through phone verification.',
    
    // 회원가입 관련
    '회원가입 정보가 올바르지 않습니다': 'Invalid signup information.',
    '이미 가입된 사용자입니다': 'User already exists.',
    '임시 키가 만료되었습니다': 'Temporary key has expired.',
    'tempKey가 유효하지 않습니다': 'TempKey is invalid.',
    
    // 일반 에러
    '서버 오류가 발생했습니다': 'Server error occurred.',
    '잘못된 요청입니다': 'Invalid request.',
    '권한이 없습니다': 'Access denied.',
    '로그인에 실패했습니다': 'Login failed.',
  };

  // 완전 일치 번역
  if (translations[koreanMessage]) {
    console.log('✅ 완전 일치 번역:', translations[koreanMessage]);
    return translations[koreanMessage];
  }

  // 부분 일치 번역 (핵심 키워드 기반)
  if (koreanMessage.includes('sms') && koreanMessage.includes('인증번호')) {
    if (koreanMessage.includes('일치하지') || koreanMessage.includes('틀렸습니다')) {
      console.log('✅ 부분 일치 번역: SMS 인증 실패');
      return 'Phone verification failed. Please complete phone verification again.';
    }
    if (koreanMessage.includes('만료')) {
      console.log('✅ 부분 일치 번역: SMS 인증번호 만료');
      return 'Phone verification has expired. Please verify your phone number again.';
    }
  }

  if (koreanMessage.includes('PIN') || koreanMessage.includes('핀번호') || koreanMessage.includes('비밀번호')) {
    if (koreanMessage.includes('올바르지') || koreanMessage.includes('틀렸') || koreanMessage.includes('일치하지') || koreanMessage.includes('확인해주세요')) {
      console.log('✅ 부분 일치 번역: PIN 오류');
      return 'Incorrect PIN. Please try again.';
    }
    if (koreanMessage.includes('잠김') || koreanMessage.includes('5번')) {
      console.log('✅ 부분 일치 번역: 계정 잠금');
      return 'Account locked due to 5 incorrect PIN attempts.\nPlease reset your PIN through phone verification.';
    }
  }

  if (koreanMessage.includes('인증번호')) {
    if (koreanMessage.includes('일치하지') || koreanMessage.includes('맞지')) {
      console.log('✅ 부분 일치 번역: 인증번호 불일치');
      return 'Verification code does not match.';
    }
    if (koreanMessage.includes('만료')) {
      console.log('✅ 부분 일치 번역: 인증번호 만료');
      return 'Verification code has expired.';
    }
  }

  if (koreanMessage.includes('tempKey') || koreanMessage.includes('임시')) {
    console.log('✅ 부분 일치 번역: TempKey 관련');
    return 'Temporary authentication key is invalid or expired.';
  }

  if (koreanMessage.includes('사용자를 찾을 수 없습니다') || koreanMessage.includes('로그인에 실패')) {
    console.log('✅ 부분 일치 번역: 로그인 실패');
    return 'Incorrect PIN. Please try again.';
  }

  // 번역이 없으면 기본 에러 메시지
  console.log('❌ 번역 실패, 기본 메시지 사용:', koreanMessage);
  return 'An error occurred. Please try again.';
}

/**
 * 한국어 메시지인지 확인하는 헬퍼 함수
 */
function isKoreanMessage(message: string): boolean {
  // 한글 유니코드 범위: ㄱ-ㅎ (0x3131-0x318E), ㅏ-ㅣ (0x314F-0x3163), 가-힣 (0xAC00-0xD7AF)
  const koreanRegex = /[ㄱ-ㅎ|ㅏ-ㅣ|가-힣]/;
  return koreanRegex.test(message);
}
