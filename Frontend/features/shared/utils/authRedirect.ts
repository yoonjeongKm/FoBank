import { router } from 'expo-router';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { FinishParams } from '@/features/transfer/constants/typestorage';

/**
 * 주요 기능 진입 전 PIN 검증이 필요할 때 사용하는 헬퍼 함수
 * @param targetPath - 검증 완료 후 이동할 목표 경로
 */
export function requirePinVerification(targetPath: string) {
  const verificationPath = `/payment/VerificationPage?mode=login&redirect=${encodeURIComponent(targetPath)}`;
  router.push(verificationPath as any);
}

/**
 * 일반적인 재로그인 (홈으로 이동)
 */
export function requireReLogin() {
  router.push('/payment/VerificationPage?mode=login' as any);
}

export async function requirePinVerificationPayload<T = Partial<FinishParams>>(
  targetPath: string,
  payload: T,
) {
  try {
    // payload를 AsyncStorage에 임시 저장
    const payloadKey = `temp_payload_${Date.now()}`;
    await AsyncStorage.setItem(payloadKey, JSON.stringify(payload));

    console.log('💾 Payload AsyncStorage 저장:', payloadKey, payload);

    // payload 키를 URL 파라미터로 전달
    router.push({
      pathname: '/payment/VerificationPage',
      params: {
        mode: 'login',
        redirect: targetPath,
        payloadKey: payloadKey,
      },
    } as any);
  } catch (error) {
    console.error('❌ requirePinVerificationPayload 오류:', error);
    // 오류 발생 시 기본 방식으로 fallback
    router.push({
      pathname: '/payment/VerificationPage',
      params: {
        mode: 'login',
        redirect: targetPath,
      },
    } as any);
  }
}
