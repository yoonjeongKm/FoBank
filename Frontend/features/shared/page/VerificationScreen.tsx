import { router, useLocalSearchParams } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import { Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import type { AxiosError } from 'axios';

import { PinDisplay } from '@/features/shared/components/layout/PinDisplay';
import { useSignupStore } from '@/features/user/store/useSignupStore';
import { useAuthStore } from '@/features/shared/store/authStore';
import { Keypad } from '@/features/shared/components/layout/KeyPad';
import { useSignup, useResetPin } from '@/features/user/hooks/useAuth';
import { loginPin, deleteUser } from '@/features/user/api/auth.api';
import queryClient from '@/features/shared/providers/QueryProvider';
import {
  getPinLoginErrorMessage,
  getPinResetErrorMessage,
  getSignupErrorMessage,
} from '@/features/shared/utils/errorMessages';
import { requirePinVerification, requireReLogin } from '@/features/shared/utils/authRedirect';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function VerificationScreen() {
  const [step, setStep] = useState<1 | 2>(1);
  const [firstPin, setFirstPin] = useState('');
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [failureCount, setFailureCount] = useState(0); // PIN 실패 횟수
  const [isResetMode, setIsResetMode] = useState(false);
  const [isDeleteMode, setIsDeleteMode] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  const LENGTH = 6;

  // Zustand 상태
  const tempKey = useAuthStore((s) => s.tempKey);
  const accessToken = useAuthStore((s) => s.accessToken);
  const setAuth = useAuthStore((s) => s.setAuth);
  const clearAuth = useAuthStore((s) => s.clearAuth);
  const setUserField = useSignupStore((s) => s.setUserField);
  const buildSignupRequest = useSignupStore((s) => s.buildSignupRequest);

  // 회원가입 mutation 훅
  const { mutate: signup, isPending } = useSignup();

  // PIN 재설정 mutation 훅
  const { mutate: resetPinMutation, isPending: isResetPending } = useResetPin();

  // ✅ 쿼리 파라미터 읽기
  const params = useLocalSearchParams<{
    mode?: string;
    redirect?: string;
    resetPin?: string;
    payload?: string;
    payloadKey?: string;
    deleteAccount?: string;
  }>();

  // 디버깅용 로그
  console.log('🔍 VerificationPage - 받은 params:', params);

  // resetPin 파라미터나 mode=reset이면 reset 모드로 설정
  useEffect(() => {
    if (params.resetPin === 'true' || params.mode === 'reset') {
      setIsResetMode(true);
    }
    if (params.deleteAccount === 'true' || params.mode === 'delete') {
      setIsDeleteMode(true);
    }
  }, [params.resetPin, params.mode, params.deleteAccount]);

  // ✅ 현재 모드 결정 (쿼리 파라미터 > accessToken 여부)
  const mode: 'signup' | 'login' | 'reset' | 'delete' = isDeleteMode
    ? 'delete'
    : isResetMode
      ? 'reset'
      : params.mode === 'login'
        ? 'login'
        : params.mode === 'signup'
          ? 'signup'
          : accessToken
            ? 'login'
            : 'signup';

  // 회원가입 모드에서 tempKey 유효성 체크
  useEffect(() => {
    if (mode === 'signup') {
      if (!tempKey) {
        setError('Phone verification required. Please verify your phone number first.');
        console.error('❌ 회원가입 시도 시 tempKey 없음');
      } else if (tempKey.length < 10) {
        setError('Authentication key is invalid. Please verify your phone number again.');
        console.error('❌ 회원가입 시도 시 tempKey가 유효하지 않음:', tempKey.length);
      } else {
        // tempKey가 존재하고 형태가 올바르면 에러 제거
        setError(null);
      }
    }
  }, [mode, tempKey]);

  // Number button input
  const onNumberPress = useCallback(
    (d: string) => {
      // Block input if loading or account is locked
      if (isPending || isResetPending || deleteLoading || failureCount >= 5) {
        return;
      }
      setPin((prev) => (prev.length < LENGTH ? prev + d : prev));
    },
    [isPending, isResetPending, deleteLoading, failureCount],
  );

  // Backspace
  const onBackspace = useCallback(() => {
    // Block input if loading or account is locked
    if (isPending || isResetPending || deleteLoading || failureCount >= 5) {
      return;
    }
    setPin((prev) => prev.slice(0, -1));
  }, [isPending, isResetPending, deleteLoading, failureCount]);

  // Execute signup
  const handleSignup = useCallback(
    (pinCode: string) => {
      if (!tempKey) {
        setError('Authentication information not found. Please try again.');
        setPin(''); // Reset PIN immediately
        return;
      }

      // tempKey 유효성 미리 체크 (기본적인 형태 검사)
      if (tempKey.length < 10) {
        console.warn('⚠️ tempKey가 너무 짧음:', tempKey.length);
        setError('Authentication key is invalid. Please verify your phone number again.');
        setPin('');
        setStep(1);
        setFirstPin('');
        return;
      }

      setUserField('pinCode', pinCode);
      setPin(''); // Reset PIN immediately before API call to prevent infinite requests

      const request = buildSignupRequest();
      const finalRequest = { ...request, tempKey };

      console.log('📤 회원가입 요청 상세 정보:', {
        tempKey: `${tempKey.substring(0, 10)}...`,
        tempKeyLength: tempKey.length,
        tempKeyFull: tempKey, // 전체 tempKey (디버깅용)
        tempKeyType: tempKey.includes('-') ? 'UUID 형태' : '기타 형태',
        requestTime: new Date().toISOString(),
      });

      // 📊 회원가입 요청 데이터 상세 분석
      console.log('📊 회원가입 요청 필드 분석:', {
        hasEmail: !!finalRequest.email,
        emailValue: finalRequest.email,
        hasPhoneNo: !!finalRequest.phoneNo,
        phoneNoValue: finalRequest.phoneNo,
        hasFirstNm: !!finalRequest.firstNm,
        firstNmValue: finalRequest.firstNm,
        hasLastNm: !!finalRequest.lastNm,
        lastNmValue: finalRequest.lastNm,
        hasArcNo: !!finalRequest.arcNo,
        arcNoLength: finalRequest.arcNo?.length,
        hasArcIssueDate: !!finalRequest.arcIssueDate,
        arcIssueDateValue: finalRequest.arcIssueDate,
        hasPreferredLang: !!finalRequest.preferredLang,
        preferredLangValue: finalRequest.preferredLang,
        hasPinCode: !!finalRequest.pinCode,
        pinCodeLength: finalRequest.pinCode?.length,
        hasAgreements: !!finalRequest.agreements,
        agreementsCount: finalRequest.agreements?.length || 0,
        agreementsDetails: finalRequest.agreements?.map((a) => ({
          agrmId: a.agrmId,
          isAgreed: a.isAgreed,
          hasAgreedAt: !!a.agreedAt,
        })),
      });

      console.log('📤 회원가입 요청 DTO (일부):', {
        ...finalRequest,
        tempKey: `${tempKey.substring(0, 10)}...`, // 로그에서는 일부만
      });

      signup(finalRequest, {
        onSuccess: () => {
          console.log('🎉 회원가입 & 자동 로그인 성공');
          console.log('accessToken', useAuthStore.getState().accessToken);
          setFailureCount(0); // Reset failure count on success
          // 회원가입 성공 후 바로 ConnectAllAssetsPage로 이동 (PIN 검증 불필요)
          router.replace('/user/ConnectAllAssetsPage');
        },
        onError: (err) => {
          const axiosErr = err as any; // Type assertion for axios error properties
          console.error('❌ 회원가입 실패:', err);
          console.error('❌ 에러 상세 분석:', {
            // HTTP 상태 정보
            httpStatus: axiosErr?.response?.status,
            statusText: axiosErr?.response?.statusText,

            // 서버 응답 메시지
            serverMessage: axiosErr?.response?.data?.message,
            serverCode: axiosErr?.response?.data?.code,
            serverData: axiosErr?.response?.data,

            // 요청 상태 정보
            tempKeyExists: !!tempKey,
            tempKeyLength: tempKey?.length,
            requestUrl: axiosErr?.config?.url,
            requestMethod: axiosErr?.config?.method,

            // 클라이언트 에러 정보
            clientMessage: err?.message,
            errorName: err?.name,
            errorStack: err?.stack,

            // 네트워크 정보
            isNetworkError: axiosErr?.code === 'NETWORK_ERROR',
            isTimeout: axiosErr?.code === 'ECONNABORTED',

            timestamp: new Date().toISOString(),
          });

          // 500 에러인 경우 추가 분석
          if (axiosErr?.response?.status === 500) {
            console.error('🚨 500 Internal Server Error 상세 분석:', {
              possibleCauses: [
                'SSAFY OpenAPI 연동 실패',
                'Database 연결 문제',
                'ARC 암호화 실패',
                'Agreement 처리 실패',
                'User 생성 실패',
              ],
              troubleshooting: [
                '백엔드 서버 로그 확인 필요',
                'Database 연결 상태 확인',
                '외부 API 상태 확인',
                '요청 데이터 유효성 검증',
              ],
              requestDataSummary: {
                email: finalRequest?.email,
                phoneNo: finalRequest?.phoneNo,
                arcNo: finalRequest?.arcNo ? `${finalRequest.arcNo.substring(0, 3)}***` : 'none',
                agreementsCount: finalRequest?.agreements?.length || 0,
              },
            });
          }

          const errorMessage = getSignupErrorMessage(err);
          setError(errorMessage);
          setStep(1);
          setFirstPin('');
          setPin('');

          // tempKey 관련 에러면 전화번호 인증 페이지로 이동 안내
          const serverMessage = axiosErr?.response?.data?.message || err?.message || '';
          if (
            serverMessage.includes('sms') ||
            serverMessage.includes('인증번호') ||
            serverMessage.includes('tempKey') ||
            serverMessage.includes('임시')
          ) {
            setTimeout(() => {
              console.log('🔄 tempKey 관련 에러로 전화번호 인증 페이지 이동 안내');
              // 3초 후 전화번호 인증 페이지로 자동 이동
              router.replace('/user/PhoneAuthPage');
            }, 3000);
          }
        },
      });
    },
    [tempKey, signup, setUserField, buildSignupRequest],
  );

  // Execute PIN reset
  const handleResetPin = useCallback(
    (newPinCode: string) => {
      // Use actual phone number entered in PhoneAuthPage (non-masked number)
      const actualPhoneNo = useSignupStore.getState().user.phoneNo;
      if (!actualPhoneNo) {
        console.error('❌ 실제 전화번호 정보 없음');
        setError('Phone number information not found. Please verify again.');
        setPin(''); // Reset PIN immediately
        return;
      }

      console.log('📱 실제 전화번호:', actualPhoneNo);
      setPin(''); // Reset PIN immediately before API call to prevent infinite requests

      resetPinMutation(
        { phoneNo: actualPhoneNo, newPinCode },
        {
          onSuccess: () => {
            console.log('🎉 PIN 재설정 & 자동 로그인 성공');
            setFailureCount(0); // Reset failure count on success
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
        },
      );
    },
    [resetPinMutation, params],
  );

  // Execute account deletion
  const handleDeleteAccount = useCallback(
    async (pinCode: string) => {
      try {
        setDeleteLoading(true);
        setPin(''); // Reset PIN immediately before API call to prevent infinite requests

        const response = await deleteUser({ pinCode });
        console.log('✅ 회원탈퇴 성공:', response);

        // Initialize all states after account deletion completion
        await clearAuth(); // Initialize Zustand
        queryClient.removeQueries(); // Initialize React Query cache

        // Navigate to account deletion completion page (or splash page)
        router.replace('/common/SplashPage');
      } catch (error: any) {
        console.error('❌ 회원탈퇴 실패:', error);

        // Handle PIN errors
        if (error.response?.status === 400) {
          setError('Invalid PIN. Please try again.');
        } else if (error.response?.status === 404) {
          setError('User not found. Please contact support.');
        } else if (error.response?.status === 409) {
          setError('Account is already deleted.');
        } else {
          setError('Failed to delete account. Please try again.');
        }

        setPin('');
      } finally {
        setDeleteLoading(false);
      }
    },
    [clearAuth],
  );

  // Account lock handling function
  const handleAccountLock = useCallback(async () => {
    console.log('🔒 계정 잠김 처리 시작');
    await AsyncStorage.setItem('accountLocked', 'true');
    await useAuthStore.getState().clearAuth(); // Clear current authentication state
    router.replace('/common/SplashPage');
  }, []);

  // Execute login
  const handleLogin = useCallback(
    async (pinCode: string) => {
      setPin(''); // Reset PIN immediately before API call to prevent infinite requests

      try {
        const res = await loginPin(pinCode);
        console.log('📥 로그인 응답:', res);

        if (res.status === 200) {
          // Reset failure count on successful login
          setFailureCount(0);
          setError(null);
          console.log('✅ PIN 로그인 성공 - 실패 횟수 초기화');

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
                  params: decodedPayload,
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
                params: decodedPayload,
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
          setError(res.message || 'Login failed.');
          setPin('');
        }
      } catch (err: any) {
        console.error('❌ PIN 로그인 실패:', err);
        console.error('📊 백엔드 응답 상세:', {
          status: err.response?.status,
          message: err.response?.data?.message,
          failCount: err.response?.data?.data?.failCount,
        });

        const status = err.response?.status;
        
        // 백엔드에서 받은 실제 누적 실패 횟수 사용
        // 백엔드 응답 예시: { "status": 401, "message": "잘못된 PIN 코드입니다.", "data": { "failCount": 2 } }
        let currentFailCount: number | string = 1; // 기본값
        if (err.response?.data?.data?.failCount !== undefined) {
          // 백엔드 응답: response.data.data.failCount
          currentFailCount = err.response.data.data.failCount;
          if (typeof currentFailCount === 'number') {
            setFailureCount(currentFailCount);
          }
          console.log('🔢 백엔드에서 받은 정확한 누적 실패 횟수 (data.data.failCount):', currentFailCount);
        } else {
          // 백엔드에서 failCount 미제공 시
          console.warn('⚠️ 백엔드에서 failCount 미제공 - 정확한 실패 횟수 알 수 없음');
          console.log('📊 현재 에러 응답 data 구조:', err.response?.data);
          currentFailCount = '?'; // 알 수 없음 표시
        }

        // 403 USER_LOCKED 에러 처리
        if (status === 403) {
          setError('Account locked due to 5 incorrect PIN attempts.\nPlease reset your PIN through phone verification.');
          setTimeout(() => {
            handleAccountLock();
          }, 2000); // Move to splash after 2 seconds
          return;
        }

        // 401 INVALID_PIN 및 기타 에러 처리 (1-4회 실패)
        const baseErrorMessage = getPinLoginErrorMessage(err);
        
        // 실패 횟수가 5 이상이면 계정 잠금 처리
        if (typeof currentFailCount === 'number' && currentFailCount >= 5) {
          setError('Account locked due to 5 incorrect PIN attempts.\nPlease reset your PIN through phone verification.');
          setTimeout(() => {
            handleAccountLock();
          }, 2000);
          return;
        }

        // 실패 횟수와 함께 에러 메시지 표시 (1-4회 실패)
        const countDisplay = typeof currentFailCount === 'number' 
          ? `\n(${currentFailCount}/5)` 
          : ''; // 백엔드에서 정확한 failCount를 안 주면 표시 안 함
        
        setError(`${baseErrorMessage}${countDisplay}`);
        setPin('');
      }
    },
    [setAuth, params, failureCount, handleAccountLock],
  );

  // When PIN input is completed
  useEffect(() => {
    console.log('Current mode:', mode, 'PIN input length:', pin.length);

    // Don't process if loading (prevent infinite requests)
    if (isPending || isResetPending || deleteLoading) {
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
            setError('PINs do not match. Please try again.');
            setFirstPin('');
            setPin('');
            setStep(1);
          }
        }
      } else if (mode === 'delete') {
        handleDeleteAccount(pin);
      } else {
        handleLogin(pin);
      }
    }
  }, [
    pin,
    step,
    firstPin,
    handleSignup,
    handleLogin,
    handleResetPin,
    handleDeleteAccount,
    mode,
    isPending,
    isResetPending,
    deleteLoading,
  ]);

  return (
    <SafeAreaView className="flex-1 bg-[#F5F7FB]">
      <View className="flex-1 items-center justify-center">
        <PinDisplay
          title={
            isPending || isResetPending || deleteLoading
              ? 'Processing...'
              : mode === 'signup'
                ? step === 1
                  ? 'Set your PIN'
                  : 'Confirm your PIN'
                : mode === 'reset'
                  ? step === 1
                    ? 'Set new PIN'
                    : 'Confirm new PIN'
                  : mode === 'delete'
                    ? 'Enter your PIN to delete account'
                    : failureCount >= 5
                      ? 'Account Locked'
                      : 'Enter your PIN'
          }
          value={pin}
        />
        {error && <Text className="mt-4 text-center text-errorColor body-sm-regular">{error}</Text>}

        {/* "I don't know the password" button - shown only in login mode (hidden in signup and PIN reset modes) */}
        {mode === 'login' && (
          <TouchableOpacity
            onPress={() => {
              // Navigate to PhoneAuthPage for phone verification
              router.push('/user/PhoneAuthPage?resetPin=true');
            }}
            className="mt-12 rounded-md border border-black px-4 py-2"
          >
            <Text className="text-center text-black body-xs-medium">I don’t know the password</Text>
          </TouchableOpacity>
        )}
      </View>

      <Keypad
        onNumberPress={onNumberPress}
        onBackspace={onBackspace}
        disabled={
          pin.length >= LENGTH || isPending || isResetPending || deleteLoading || failureCount >= 5
        }
        className="shadow-[0px_-4px_16px_rgba(0,0,0,0.06)]"
      />
    </SafeAreaView>
  );
}
