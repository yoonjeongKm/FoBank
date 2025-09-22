import type { Href } from 'expo-router';
import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PinDisplay } from '@/features/shared/components/layout/PinDisplay';
import { Keypad } from '../components/layout/KeyPad';

/**
 * VerificationScreen
 * --------------------
 * 사용법:
 * 1. 인증이 필요한 곳에서 다음과 같이 호출
 *
 *    router.push({
 *      pathname: '/payment/VerificationPage',
 *      params: { successRoute: '/asset/my-account-link/MyAccountLinkPage' },
 *    });
 *
 * 2. 그러면 VerificationScreen이 실행되고,
 *    PIN 입력 성공 시 successRoute로 이동
 *
 * 3. successRoute를 넘기지 않으면 기본 '/' 로 이동
 */
export default function VerificationScreen() {
  const [pin, setPin] = useState('');
  const [isVerified, setIsVerified] = useState(false);
  const [attempts, setAttempts] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const PIN = '111111'; // ✅ 현재 고정된 테스트용 PIN
  const LENGTH = 6;
  const MAX_ATTEMPTS = 5;

 const { successRoute, successPayload } =
    useLocalSearchParams<{ successRoute?: string; successPayload?: string }>();

  const safeDecode = (v?: string) => {
    if (!v) return undefined;
    try {
      return decodeURIComponent(v);
    } catch {
      return v;
    }
  };
  
  // ✅ 숫자 버튼 입력
  const onNumberPress = useCallback(
    (d: string) => {
      if (attempts >= MAX_ATTEMPTS) return pin; // 입력 차단

      setPin((prev) => {
        if (prev.length >= LENGTH) return prev;
        return prev + d;
      });
    },
    [attempts, pin],
  );

  // ✅ 백스페이스
  const onBackspace = useCallback(() => {
    setPin((p) => p.slice(0, -1));
  }, []);

  // ✅ PIN이 6자리 되었을 때만 검증 요청 실행
  useEffect(() => {
    if (pin.length === LENGTH) {
      if (pin === PIN) {
        /**
         * 🔐 TODO: API 연동 (PIN 검증)
         * verifyPinAPI(pin)
         *   .then(() => setIsVerified(true))
         *   .catch(() => {
         *     setError("Server verification failed");
         *     setPin("");
         *   });
         */
        setIsVerified(true);
        setError(null);
      } else {
        setAttempts((prev) => prev + 1);
        setError(`Incorrect PIN. Try again. (${attempts + 1}/${MAX_ATTEMPTS})`);
        setPin('');

        /**
         * 🚨 TODO: 5회 오류 이벤트 처리
         * if (attempts + 1 === MAX_ATTEMPTS) {
         *   lockAccountAPI();
         *   setError("Too many failed attempts. Account locked.");
         *   router.replace("/error/LockedPage");
         * }
         */
      }
    }
  }, [pin, attempts]);

  // ✅ 인증 성공 시 이동
  useEffect(() => {
    if (!isVerified) return;

    const route = safeDecode(successRoute) ?? '/';
    const payloadStr = safeDecode(successPayload);

    let params: Record<string, string> | undefined;
    if (payloadStr) {
      try {
        params = JSON.parse(payloadStr);
      } catch {
        // payload 파싱 실패 시 그냥 무시하고 경로만 이동
      }
    }

    if (params) {
      router.replace({ pathname: route as any, params });
    } else {
      router.replace(route as any);
    }
  }, [isVerified, successRoute, successPayload]);

  return (
    <SafeAreaView className="flex-1 bg-[#F5F7FB]">
      {/* 상단 문구 + PIN 점 표시 */}
      <View className="-translate-y-30 flex-1 items-center justify-center">
        <PinDisplay title="Enter the Password" value={pin} />

        {/* 에러 메시지 */}
        {error && <Text className="mt-4 text-errorColor">{error}</Text>}
      </View>

      {/* 키패드 */}
      <Keypad
        onNumberPress={onNumberPress}
        onBackspace={onBackspace}
        disabled={pin.length >= LENGTH || attempts >= MAX_ATTEMPTS}
        className="shadow-[0px_-4px_16px_rgba(0,0,0,0.06)]"
      />
    </SafeAreaView>
  );
}
