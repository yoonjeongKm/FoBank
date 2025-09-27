import AsyncStorage from '@react-native-async-storage/async-storage';
import { router } from 'expo-router';
import { jwtDecode } from 'jwt-decode';
import { useEffect, useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AlertModal from '@/features/shared/components/layout/alert-modal/AlertModal';
import SplashLogo from '@/assets/svg/splashLogo.svg';
import { useAuthStore } from '@/features/shared/store/authStore';
import { getMyInfo } from '@/features/user/api/auth.api';

export default function SplashPage() {
  const { accessToken, isAuthenticated, user, clearAuth, setAuth } = useAuthStore();
  const [showAccountLockedModal, setShowAccountLockedModal] = useState(false);

  // 🔍 회원정보 조회 API 응답의 모든 필수 정보가 주스탄스에 있는지 확인
  const isCompleteUserInfo = (userData: any) => {
    if (!userData) return false;

    const hasRequiredFields = !!(
      userData.email &&
      userData.phoneNo &&
      userData.fullNm &&
      userData.firstNm &&
      userData.lastNm &&
      userData.preferredLang &&
      typeof userData.isActive === 'boolean' &&
      typeof userData.anonymized === 'boolean' &&
      typeof userData.isLocked === 'boolean' &&
      userData.primaryAcctId !== null &&
      userData.primaryAcctId !== undefined &&
      userData.primaryCardId !== null &&
      userData.primaryCardId !== undefined
    );

    console.log('🔍 회원정보 조회 API 응답 완성도 확인:', {
      hasRequired: hasRequiredFields,
      basicFields: {
        email: !!userData.email,
        phone: !!userData.phoneNo,
        fullNm: !!userData.fullNm,
        firstNm: !!userData.firstNm,
        lastNm: !!userData.lastNm,
        preferredLang: !!userData.preferredLang,
      },
      accountFields: {
        isActive: typeof userData.isActive === 'boolean',
        anonymized: typeof userData.anonymized === 'boolean',
        isLocked: typeof userData.isLocked === 'boolean',
      },
      assetFields: {
        primaryAcctId: userData.primaryAcctId,
        primaryCardId: userData.primaryCardId,
      },
      assetFieldsDefined: {
        primaryAcctIdDefined:
          userData.primaryAcctId !== null && userData.primaryAcctId !== undefined,
        primaryCardIdDefined:
          userData.primaryCardId !== null && userData.primaryCardId !== undefined,
      },
    });

    return hasRequiredFields;
  };

  useEffect(() => {
    const checkAuthAndNavigate = async () => {
      const { setPrimaryAccount } = useAuthStore.getState();

      // 계정 잠김 상태 확인
      const isAccountLocked = await AsyncStorage.getItem('accountLocked');
      if (isAccountLocked === 'true') {
        console.log('🔒 계정이 잠긴 상태입니다');
        setShowAccountLockedModal(true);
        return;
      }

      try {
        // 만료 토큰이면 클리어
        if (accessToken) {
          const decoded: { exp: number } = jwtDecode(accessToken);
          const now = Math.floor(Date.now() / 1000);
          if (decoded.exp < now) {
            console.log('⚠️ AccessToken 만료 또는 유효하지 않음 → 인증 초기화');
            await clearAuth();
          }
        }
      } catch (_e) {
        if (accessToken) {
          console.log('🚨 AccessToken 디코드 실패 → 인증 초기화');
          await clearAuth();
        }
      }

      // 📝 3가지 케이스별 로직
      if (accessToken && user && isAuthenticated && isCompleteUserInfo(user)) {
        // Case 3
        console.log('✅ 토큰와 회원정보 응답 모두 존재 → 비밀번호 입력으로 이동');
        router.replace('/payment/VerificationPage?mode=login');
      } else if (accessToken && (!user || !isCompleteUserInfo(user))) {
        // Case 2
        console.log(
          '🔑 토큰 있지만 회원정보 조회 API 응답값 없음/불완전 → API 호출 후 비밀번호 입력으로',
          {
            hasUser: !!user,
            isUserComplete: user ? isCompleteUserInfo(user) : false,
            primaryAcctIdMissing: user && typeof user.primaryAcctId === 'undefined',
            primaryCardIdMissing: user && typeof user.primaryCardId === 'undefined',
          },
        );

        try {
          console.log('📞 회원정보 조회 API 호출 시작...');
          const userInfoResponse = await getMyInfo();
          console.log('📦 회원정보 조회 API 응답 받음');

          // 📋 응답값 상세 로그
          console.log('🔍 회원정보 조회 API 응답값:', {
            ...userInfoResponse,
            전체_응답객체: userInfoResponse,
          });

          // ✅ primaryAccount 갱신
          if (userInfoResponse.primaryAcctId) {
            setPrimaryAccount(userInfoResponse.primaryAcctId);
            console.log('✅ primaryAccount 저장 완료:', userInfoResponse.primaryAcctId);
          }

          if (userInfoResponse.primaryCardId) {
            useAuthStore.getState().setPrimaryCard(userInfoResponse.primaryCardId);
            console.log('✅ primaryCard 저장 완료:', userInfoResponse.primaryCardId);
          }

          // ✅ 토큰 유지하면서 유저 정보 갱신
          await setAuth(
            accessToken!,
            useAuthStore.getState().refreshToken!,
            useAuthStore.getState().expiredIn,
            userInfoResponse,
          );

          // 🔍 회원정보 조회 후에도 자산 정보가 없으면 자산 연결 페이지로 이동
          // if (!userInfoResponse.primaryAcctId || !userInfoResponse.primaryCardId) {
          //   console.log('⚠️ 회원정보 조회 후에도 자산 정보 없음 → 자산 연결 페이지로 이동', {
          //     primaryAcctId: userInfoResponse.primaryAcctId,
          //     primaryCardId: userInfoResponse.primaryCardId,
          //   });
          //   router.replace('/common/AssetLinkPage');
          //   return;
          // }

          console.log('✅ 회원정보 조회 API 성공 → 주스탄스에 담기 완료 → 비밀번호 입력으로 이동');
          router.replace('/payment/VerificationPage?mode=login');
        } catch (error) {
          console.log('❌ 회원정보 조회 API 실패:', error);
          router.replace('/user/PhoneAuthPage');
        }
      } else {
        // Case 1
        console.log('🚨 토큰 없음 → 핸드폰 번호 인증으로 이동');
        router.replace('/user/PhoneAuthPage');
      }
    };

    const timer = setTimeout(checkAuthAndNavigate, 500);
    return () => clearTimeout(timer);
  }, [accessToken, isAuthenticated, user, clearAuth]);

  const handleAccountLockedConfirm = async () => {
    setShowAccountLockedModal(false);
    await AsyncStorage.removeItem('accountLocked');
    console.log('🔓 계정 잠김 상태 해제 → 핸드폰 인증으로 이동');
    router.replace('/user/PhoneAuthPage?resetPin=true');
  };

  const handleAccountLockedClose = () => {
    setShowAccountLockedModal(false);
  };

  return (
    <SafeAreaView className="flex-1 items-center justify-center bg-white">
      <View className="flex-1 items-center justify-center">
        <View className="h-full w-full items-center justify-center">
          <SplashLogo width={140} height={140} />
        </View>
      </View>

      {/* 계정 잠김 알림 모달 */}
      <AlertModal
        isVisible={showAccountLockedModal}
        onClose={handleAccountLockedClose}
        title="Account Locked"
        variant="single-confirm-btn"
        confirmText="Reset PIN"
        onConfirm={handleAccountLockedConfirm}
      >
        <Text className="text-gray-700 body-md-regular">
          Your account has been locked due to 5 incorrect PIN attempts.{'\n'}
          Please reset your PIN through phone verification.
        </Text>
      </AlertModal>
    </SafeAreaView>
  );
}
