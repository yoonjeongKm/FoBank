import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { jwtDecode } from 'jwt-decode';
import FoFoPng from '@/features/shared/components/ui/FoFo/FoFo';
import { useAuthStore } from '@/features/shared/store/authStore';
import AlertModal from '@/features/shared/components/layout/alert-modal/AlertModal';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getMyInfo } from '@/features/user/api/auth.api';

export default function SplashPage() {
  const { accessToken, isAuthenticated, user, clearAuth, setAuth } = useAuthStore();
  const [showAccountLockedModal, setShowAccountLockedModal] = useState(false);

  // 🔍 회원정보 조회 API 응답의 모든 필수 정보가 주스탄스에 있는지 확인
  const isCompleteUserInfo = (userData: any) => {
    if (!userData) return false;

    // getMyInfo API 응답의 필수 필드들 확인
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
      typeof userData.primaryAcctId !== 'undefined' &&  // undefined가 아니어야 함
      typeof userData.primaryCardId !== 'undefined'     // undefined가 아니어야 함
    );

    console.log('🔍 회원정보 조회 API 응답 완성도 확인:', {
      hasRequired: hasRequiredFields,
      basicFields: {
        email: !!userData.email,
        phone: !!userData.phoneNo,
        fullNm: !!userData.fullNm,
        firstNm: !!userData.firstNm,
        lastNm: !!userData.lastNm,
        preferredLang: !!userData.preferredLang
      },
      accountFields: {
        isActive: typeof userData.isActive === 'boolean',
        anonymized: typeof userData.anonymized === 'boolean',
        isLocked: typeof userData.isLocked === 'boolean'
      },
      assetFields: {
        primaryAcctId: userData.primaryAcctId,
        primaryCardId: userData.primaryCardId
      },
      assetFieldsDefined: {
        primaryAcctIdDefined: typeof userData.primaryAcctId !== 'undefined',
        primaryCardIdDefined: typeof userData.primaryCardId !== 'undefined'
      }
    });

    return hasRequiredFields;
  };

  useEffect(() => {
    const checkAuthAndNavigate = async () => {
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
        // decode 실패 시 안전하게 초기화
        if (accessToken) {
          console.log('🚨 AccessToken 디코드 실패 → 인증 초기화');
          await clearAuth();
        }
      }

      // 📝 3가지 케이스별 로직
      if (accessToken && user && isAuthenticated && isCompleteUserInfo(user)) {
        // Case 3: 토큰 있고 회원정보 조회 API 응답값도 있는 경우 → 바로 비밀번호 입력으로
        console.log('✅ 토큰와 회원정보 응답 모두 존재 → 비밀번호 입력으로 이동');
        router.replace('/payment/VerificationPage?mode=login');
      } else if (accessToken && (!user || !isCompleteUserInfo(user))) {
        // Case 2: 토큰 있지만 회원정보 조회 API 응답값이 없을 때 → API 호출해서 주스탄스에 담기 → 비밀번호 입력으로
        console.log('🔑 토큰 있지만 회원정보 조회 API 응답값 없음/불완전 → API 호출 후 비밀번호 입력으로', {
          hasUser: !!user,
          isUserComplete: user ? isCompleteUserInfo(user) : false,
          primaryAcctIdMissing: user && typeof user.primaryAcctId === 'undefined',
          primaryCardIdMissing: user && typeof user.primaryCardId === 'undefined'
        });
        try {
          console.log('📞 회원정보 조회 API 호출 시작...');
          const userInfoResponse = await getMyInfo();
          console.log('📦 회원정보 조회 API 응답 받음');

          // 📋 회원정보 조회 API 응답값 상세 로그
          console.log('🔍 회원정보 조회 API 응답값:', {
            email: userInfoResponse.email,
            phoneNo: userInfoResponse.phoneNo,
            fullNm: userInfoResponse.fullNm,
            firstNm: userInfoResponse.firstNm,
            middleNm: userInfoResponse.middleNm,
            lastNm: userInfoResponse.lastNm,
            preferredLang: userInfoResponse.preferredLang,
            isActive: userInfoResponse.isActive,
            anonymized: userInfoResponse.anonymized,
            isLocked: userInfoResponse.isLocked,
            primaryAcctId: userInfoResponse.primaryAcctId,
            primaryCardId: userInfoResponse.primaryCardId,
            전체_응답객체: userInfoResponse
          });

          // 토큰 유지하면서 유저 정보만 업데이트
          await setAuth(accessToken!, useAuthStore.getState().refreshToken!, useAuthStore.getState().expiredIn, userInfoResponse);

          console.log('✅ 회원정보 조회 API 성공 → 주스탄스에 담기 완료 → 비밀번호 입력으로 이동');
          router.replace('/payment/VerificationPage?mode=login');
        } catch (error) {
          console.log('❌ 회원정보 조회 API 실패:', error);
          console.log('❌ 회원정보 조회 API 실패 → 핸드폰 인증으로 이동');
          router.replace('/user/PhoneAuthPage');
        }
      } else {
        // Case 1: 토큰이 없는 경우 → 핸드폰 번호 인증으로
        console.log('🚨 토큰 없음 → 핸드폰 번호 인증으로 이동');
        router.replace('/user/PhoneAuthPage');
      }
    };

    const timer = setTimeout(checkAuthAndNavigate, 500);
    return () => clearTimeout(timer);
  }, [accessToken, isAuthenticated, user, clearAuth]);

  const handleAccountLockedConfirm = async () => {
    setShowAccountLockedModal(false);
    // 계정 잠김 상태 해제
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
        <FoFoPng />
      </View>

      {/* 계정 잠김 알림 모달 */}
      <AlertModal
        isVisible={showAccountLockedModal}
        onClose={handleAccountLockedClose}
        title="계정이 잠겼습니다"
        variant="single-confirm-btn"
        confirmText="PIN 재설정하기"
        onConfirm={handleAccountLockedConfirm}
      >
        <Text className="body-md-regular text-gray-700">
          PIN 번호를 5번 이상 잘못 입력하여 계정이 잠겼습니다.{'\n'}
          본인 인증을 통해 PIN을 재설정하세요.
        </Text>
      </AlertModal>
    </SafeAreaView>
  );
}
