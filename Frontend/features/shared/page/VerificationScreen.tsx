import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PinDisplay } from '@/features/shared/components/layout/PinDisplay';
import { useSignupStore } from '@/features/user/store/useSignupStore';
import { useAuthStore } from '@/features/shared/store/authStore';
import { Keypad } from '@/features/shared/components/layout/KeyPad';
import { useSignup, useResetPin } from '@/features/user/hooks/useAuth';
import { loginPin } from '@/features/user/api/auth.api';
import { getPinLoginErrorMessage, getPinResetErrorMessage, getSignupErrorMessage } from '@/features/shared/utils/errorMessages';
import { requireReLogin } from '@/features/shared/utils/authRedirect';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function VerificationScreen() {
  const [step, setStep] = useState<1 | 2>(1);
  const [firstPin, setFirstPin] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [failureCount, setFailureCount] = useState(0); // PIN 실패 횟수
  const [isResetMode, setIsResetMode] = useState(false);

  const LENGTH = 6;

  // Zustand 상태
  const tempKey = useAuthStore((s) => s.tempKey);
  const accessToken = useAuthStore((s) => s.accessToken);
  const setAuth = useAuthStore((s) => s.setAuth);
  const setUserField = useSignupStore((s) => s.setUserField);
  const buildSignupRequest = useSignupStore((s) => s.buildSignupRequest);

  // 회원가입 mutation 훅
  const { mutate: signup, isPending } = useSignup();
  
  // PIN 재설정 mutation 훅
  const { mutate: resetPinMutation, isPending: isResetPending } = useResetPin();

  // ✅ 쿼리 파라미터 읽기
  const params = useLocalSearchParams<{ mode?: string; redirect?: string; resetPin?: string; payload?: string; payloadKey?: string }>();
  
  // 디버깅용 로그
  console.log('🔍 VerificationPage - 받은 params:', params);
  
  // resetPin 파라미터나 mode=reset이면 reset 모드로 설정
  useEffect(() => {
    if (params.resetPin === 'true' || params.mode === 'reset') {
      setIsResetMode(true);
    }
  }, [params.resetPin, params.mode]);

  // ✅ 현재 모드 결정 (쿼리 파라미터 > accessToken 여부)
  const mode: 'signup' | 'login' | 'reset' = isResetMode
    ? 'reset'
    : params.mode === 'login'
      ? 'login'
      : params.mode === 'signup'
        ? 'signup'
        : accessToken
          ? 'login'
          : 'signup';

  // 숫자 버튼 입력
  const onNumberPress = useCallback((d: string) => {
    // 로딩 중이거나 계정이 잠긴 상태면 입력 차단
    if (isPending || isResetPending || failureCount >= 5) {
      return;
    }
    setPin((prev) => (prev.length < LENGTH ? prev + d : prev));
  }, [isPending, isResetPending, failureCount]);

  // 백스페이스
  const onBackspace = useCallback(() => {
    // 로딩 중이거나 계정이 잠긴 상태면 입력 차단
    if (isPending || isResetPending || failureCount >= 5) {
      return;
    }
    setPin((prev) => prev.slice(0, -1));
  }, [isPending, isResetPending, failureCount]);

  // 회원가입 실행
  const handleSignup = useCallback(
    (pinCode: string) => {
      if (!tempKey) {
        setError('인증 정보가 없습니다. 다시 시도해주세요.');
        setPin(''); // 즉시 PIN 리셋
        return;
      }
      setUserField('pinCode', pinCode);
      setPin(''); // API 호출 전 즉시 PIN 리셋하여 무한 요청 방지

      const request = buildSignupRequest();
      const finalRequest = { ...request, tempKey };

      console.log('📤 회원가입 요청 DTO:', finalRequest);

      signup(finalRequest, {
        onSuccess: () => {
          console.log('🎉 회원가입 & 자동 로그인 성공');
          setFailureCount(0); // 성공 시 실패 횟수 초기화
          router.replace('/');
        },
        onError: (err) => {
          console.error('❌ 회원가입 실패:', err);
          setError(getSignupErrorMessage(err));
          setStep(1);
          setFirstPin('');
          setPin('');
        },
      });
    },
    [tempKey, signup, setUserField, buildSignupRequest],
  );

  // PIN 재설정 실행
  const handleResetPin = useCallback(
    (newPinCode: string) => {
      // PhoneAuthPage에서 입력한 실제 전화번호 사용 (마스킹 안 된 번호)
      const actualPhoneNo = useSignupStore.getState().user.phoneNo;
      if (!actualPhoneNo) {
        console.error('❌ 실제 전화번호 정보 없음');
        setError('전화번호 정보를 찾을 수 없습니다. 다시 인증해주세요.');
        setPin(''); // 즉시 PIN 리셋
        return;
      }

      console.log('📱 실제 전화번호:', actualPhoneNo);
      setPin(''); // API 호출 전 즉시 PIN 리셋하여 무한 요청 방지
      
      resetPinMutation(
        { phoneNo: actualPhoneNo, newPinCode },
        {
          onSuccess: () => {
            console.log('🎉 PIN 재설정 & 자동 로그인 성공');
            setFailureCount(0); // 성공 시 실패 횟수 초기화
            // redirect 경로가 있으면 해당 경로로, 없으면 홈으로
            const redirectPath = params.redirect ? decodeURIComponent(params.redirect) : '/';
            router.replace(redirectPath as any);
          },
          onError: (err) => {
            console.error('❌ PIN 재설정 실패:', err);
            setError(getPinResetErrorMessage(err));
            setStep(1);
            setFirstPin('');
            setPin('');
          },
        }
      );
    },
    [resetPinMutation, params],
  );

  // 계정 잠김 처리 함수
  const handleAccountLock = useCallback(async () => {
    console.log('🔒 계정 잠김 처리 시작');
    await AsyncStorage.setItem('accountLocked', 'true');
    await useAuthStore.getState().clearAuth(); // 현재 인증 상태 정리
    router.replace('/common/SplashPage');
  }, []);

  // 로그인 실행
  const handleLogin = useCallback(
    async (pinCode: string) => {
      setPin(''); // API 호출 전 즉시 PIN 리셋하여 무한 요청 방지
      
      try {
        const res = await loginPin(pinCode);
        console.log('📥 로그인 응답:', res);

        if (res.status === 200) {
          // 로그인 성공 시 실패 횟수 초기화
          setFailureCount(0);
          setError(null);

          if (
            res.data.accessToken &&
            res.data.refreshToken &&
            res.data.user &&
            typeof res.data.expiredIn === 'number' // ✅ 타입 가드
          ) {
            // 신규 로그인 → 토큰 저장 및 완전한 사용자 정보 동기화 (AuthStore에서 처리됨)
            await setAuth(
              res.data.accessToken,
              res.data.refreshToken,
              res.data.expiredIn,
              res.data.user,
            );
            console.log('✅ 새로운 토큰 저장 완료');
          } else {
            // 기존 세션 → 토큰 없음
            console.log('✅ 기존 세션 유지 (토큰 없음)');
          }

          // 리다이렉트 경로가 있으면 해당 경로로, 없으면 홈으로
          const redirectPath = params.redirect ? decodeURIComponent(params.redirect) : '/';
          
          // payloadKey가 있으면 AsyncStorage에서 payload를 읽어서 전달
          if (params.payloadKey) {
            try {
              console.log('📦 VerificationPage - payloadKey:', params.payloadKey);
              const storedPayload = await AsyncStorage.getItem(params.payloadKey);
              
              if (storedPayload) {
                const decodedPayload = JSON.parse(storedPayload);
                console.log('📦 VerificationPage - AsyncStorage에서 읽은 payload:', decodedPayload);
                
                // 사용 후 AsyncStorage에서 삭제
                await AsyncStorage.removeItem(params.payloadKey);
                
                router.replace({
                  pathname: redirectPath as any,
                  params: decodedPayload
                });
              } else {
                console.error('❌ AsyncStorage에서 payload를 찾을 수 없음');
                router.replace(redirectPath as any);
              }
            } catch (error) {
              console.error('❌ Payload 처리 실패:', error);
              router.replace(redirectPath as any);
            }
          } else if (params.payload) {
            // 기존 방식 (URL 파라미터)도 지원
            try {
              console.log('📦 VerificationPage - 원본 payload:', params.payload);
              const decodedPayload = JSON.parse(decodeURIComponent(params.payload));
              console.log('📦 VerificationPage - 디코딩된 payload:', decodedPayload);
              
              router.replace({
                pathname: redirectPath as any,
                params: decodedPayload
              });
            } catch (error) {
              console.error('❌ Payload 파싱 실패:', error);
              console.error('❌ 원본 payload:', params.payload);
              router.replace(redirectPath as any);
            }
          } else {
            console.log('📦 VerificationPage - payload 없음, 기본 리다이렉트');
            router.replace(redirectPath as any);
          }
        } else {
          setError(res.message || '로그인에 실패했습니다.');
          setPin('');
        }
      } catch (err: any) {
        console.error('❌ 로그인 실패:', err);
        console.error('📊 에러 상세:', {
          status: err.response?.status,
          message: err.response?.data?.message,
          code: err.response?.data?.code,
        });
        
        // 실패 횟수 증가
        const newFailureCount = failureCount + 1;
        setFailureCount(newFailureCount);

        // 5번째 실패 시 계정 잠김 처리
        if (newFailureCount >= 5) {
          setError('PIN을 5번 잘못 입력하여 계정이 잠겼습니다.');
          setTimeout(() => {
            handleAccountLock();
          }, 2000); // 2초 후 스플래시로 이동
          return;
        }

        // 시도 횟수와 함께 에러 메시지 표시
        const baseErrorMessage = getPinLoginErrorMessage(err);
        setError(`${baseErrorMessage}\n(${newFailureCount}/5)`);
        setPin('');
      }
    },
    [setAuth, params, failureCount, handleAccountLock],
  );

  // PIN 입력 완료 시
  useEffect(() => {
    console.log('현재 모드:', mode, 'PIN 입력 길이:', pin.length);

    // 로딩 중이면 처리하지 않음 (무한 요청 방지)
    if (isPending || isResetPending) {
      return;
    }

    if (pin.length === LENGTH) {
      if (mode === 'signup' || mode === 'reset') {
        if (step === 1) {
          setFirstPin(pin);
          setPin('');
          setStep(2);
          setError(null);
        } else {
          if (pin === firstPin) {
            if (mode === 'signup') {
              handleSignup(pin);
            } else {
              handleResetPin(pin);
            }
          } else {
            setError('PIN이 일치하지 않습니다. 다시 시도해주세요.');
            setFirstPin('');
            setPin('');
            setStep(1);
          }
        }
      } else {
        handleLogin(pin);
      }
    }
  }, [pin, step, firstPin, handleSignup, handleLogin, handleResetPin, mode, isPending, isResetPending]);

  return (
    <SafeAreaView className="flex-1 bg-[#F5F7FB]">
      <View className="flex-1 items-center justify-center">
        <PinDisplay
          title={
            isPending || isResetPending
              ? 'Processing...'
              : mode === 'signup'
                ? step === 1
                  ? 'Set your PIN'
                  : 'Confirm your PIN'
                : mode === 'reset'
                  ? step === 1
                    ? 'Set new PIN'
                    : 'Confirm new PIN'
                  : failureCount >= 5
                    ? '계정이 잠겼습니다'
                    : 'Enter your PIN'
          }
          value={pin}
        />
        {error && (
          <Text className="mt-4 text-errorColor text-center body-sm-regular">
            {error}
          </Text>
        )}
        
        {/* 비밀번호를 몰라요 버튼 - 로그인 모드일 때만 표시 (회원가입, PIN 재설정 모드에서는 숨김) */}
        {mode === 'login' && (
          <TouchableOpacity
            onPress={() => {
              // 휴대폰 인증을 위해 PhoneAuthPage로 이동
              router.push('/user/PhoneAuthPage?resetPin=true');
            }}
            className="mt-12 border border-black rounded-md px-4 py-2"
          >
            <Text className="text-black body-xs-medium text-center">
              비밀번호를 몰라요
            </Text>
          </TouchableOpacity>
        )}
      </View>

      <Keypad
        onNumberPress={onNumberPress}
        onBackspace={onBackspace}
        disabled={pin.length >= LENGTH || isPending || isResetPending || failureCount >= 5}
        className="shadow-[0px_-4px_16px_rgba(0,0,0,0.06)]"
      />
    </SafeAreaView>
  );
}
