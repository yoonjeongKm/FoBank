import axios from 'axios';
import { Platform } from 'react-native';

/**
 * 플랫폼별 API 기본 URL 설정
 *
 * React Native는 Android와 iOS에서 서로 다른 로컬호스트 주소를 사용합니다:
 * - Android: 10.0.2.2 (Android 에뮬레이터에서 호스트 머신의 localhost에 접근)
 * - iOS: localhost (iOS 시뮬레이터에서 호스트 머신의 localhost에 접근)
 *
 * 왜 이렇게 작성했는가:
 * - Android 에뮬레이터는 10.0.2.2를 통해 호스트 머신에 접근해야 함
 * - iOS 시뮬레이터는 localhost를 통해 호스트 머신에 접근 가능
 * - 개발 환경에서 백엔드 서버와의 통신을 위해 플랫폼별 URL 분기
 */
export const baseUrls = {
  android: 'http://10.0.2.2:3030', // Android 에뮬레이터용
  ios: 'http://localhost:3030', // iOS 시뮬레이터용
};

/**
 * Axios 인스턴스 생성 및 설정
 *
 * 이 인스턴스는 앱 전체에서 HTTP 요청을 보내기 위해 사용됩니다.
 * 기본 URL과 공통 설정을 미리 구성하여 일관된 API 호출을 보장합니다.
 *
 * 데이터 흐름:
 * 컴포넌트에서 axiosInstance 사용 → 플랫폼별 기본 URL 자동 적용 →
 * HTTP 요청 전송 → 응답 데이터 반환
 *
 * 왜 이렇게 작성했는가:
 * - axios.create()로 재사용 가능한 인스턴스 생성
 * - Platform.OS로 현재 플랫폼 감지하여 적절한 URL 자동 선택
 * - 모든 API 호출에서 일관된 기본 설정 사용
 * - 개발 환경에서 플랫폼별 서버 연결 문제 해결
 */
const axiosInstance = axios.create({
  baseURL: Platform.OS === 'android' ? baseUrls.android : baseUrls.ios,
});

export default axiosInstance;
