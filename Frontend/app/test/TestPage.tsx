// ===== 기존 테스트 페이지 (주석처리) =====
// import { MaterialIcons } from '@expo/vector-icons';
// import { router } from 'expo-router';
// import React, { useState } from 'react';
// import { Pressable, ScrollView, Text, View } from 'react-native';
//
// import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
// import { Button } from '@/features/shared/components/ui/button/Button';
// import CheckBox from '@/features/shared/components/ui/CheckBox/CheckBox';
// import { Tag } from '@/features/shared/components/ui/Tag/Tag';
// import { SafeAreaView } from 'react-native-safe-area-context';

// ===== 새로운 마이페이지 =====
import { AntDesign, Feather, MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { useAuthStore } from '@/features/shared/store/authStore';
import { logout } from '@/features/user/api/auth.api';
import AlertModal from '@/features/shared/components/layout/alert-modal/AlertModal';

export default function TestPage() {
  const { user, clearAuth } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);

  // 로그아웃 처리
  const handleLogout = async () => {
    try {
      setIsLoading(true);
      await logout();
      await clearAuth();
      router.replace('/common/SplashPage');
    } catch (error) {
      console.error('로그아웃 실패:', error);
      router.replace('/common/SplashPage');
    } finally {
      setIsLoading(false);
      setShowLogoutModal(false);
    }
  };

  // 회원탈퇴 처리
  const handleDeleteAccount = () => {
    // TODO: 회원탈퇴 API 연동
    console.log('회원탈퇴 처리');
    setShowDeleteAccountModal(false);
  };

  const formatBirthDate = (dateString: string | undefined) => {
    if (!dateString) return '';
    // YYYYMMDD -> YYYY.MM.DD 형식으로 변환
    return dateString.replace(/(\d{4})(\d{2})(\d{2})/, '$1.$2.$3');
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      {/* 헤더 */}
      <View className="bg-white px-4 py-6">
        <Text className="text-center title-xl-bold text-gray-900">
          {user?.fullNm ? `${user.fullNm}님의 정보` : '내 정보'}
        </Text>
      </View>

      <ScrollView className="flex-1" showsVerticalScrollIndicator={false}>
        {/* 프로필 섹션 */}
        <View 
          className="mx-4 bg-white p-6 rounded-2xl"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 3,
          }}
        >
          <View className="items-center">
            <View className="mb-4 h-24 w-24 items-center justify-center rounded-full bg-primaryBlue1">
              <Feather name="user" size={36} color="white" />
            </View>
            <Text className="mb-2 title-xl-bold text-gray-900">{user?.fullNm || '사용자'}</Text>
            <Text className="body-md-regular text-gray-500">{user?.email}</Text>
          </View>
        </View>

        {/* 내 정보 관리 */}
        <View 
          className="mx-4 mt-6 bg-white p-6 rounded-2xl"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 3,
          }}
        >
          <Text className="mb-6 title-lg-bold text-gray-900">내 정보 관리</Text>
          
          {/* 이름 */}
          <TouchableOpacity 
            className="mb-3 flex-row items-center justify-between py-4 px-4 rounded-xl bg-gray-50"
            onPress={() => router.push('/')}
            activeOpacity={0.7}
          >
            <View className="flex-row items-center">
              <Feather name="user" size={20} color="#6B7280" style={{ marginRight: 12 }} />
              <Text className="body-md-medium text-gray-800">이름</Text>
            </View>
            <View className="flex-row items-center">
              <Text className="mr-2 body-md-regular text-gray-600">{user?.fullNm || '홍길동'}</Text>
              <AntDesign name="right" size={16} color="#9CA3AF" />
            </View>
          </TouchableOpacity>

          {/* 생년월일 */}
          <TouchableOpacity 
            className="mb-3 flex-row items-center justify-between py-4 px-4 rounded-xl bg-gray-50"
            onPress={() => router.push('/')}
            activeOpacity={0.7}
          >
            <View className="flex-row items-center">
              <Feather name="calendar" size={20} color="#6B7280" style={{ marginRight: 12 }} />
              <Text className="body-md-medium text-gray-800">생년월일</Text>
            </View>
            <View className="flex-row items-center">
              <Text className="mr-2 body-md-regular text-gray-600">1999.01.01</Text>
              <AntDesign name="right" size={16} color="#9CA3AF" />
            </View>
          </TouchableOpacity>

          {/* 휴대폰 번호 */}
          <TouchableOpacity 
            className="mb-3 flex-row items-center justify-between py-4 px-4 rounded-xl bg-gray-50"
            onPress={() => router.push('/')}
            activeOpacity={0.7}
          >
            <View className="flex-row items-center">
              <Feather name="phone" size={20} color="#6B7280" style={{ marginRight: 12 }} />
              <Text className="body-md-medium text-gray-800">휴대폰 번호</Text>
            </View>
            <View className="flex-row items-center">
              <Text className="mr-2 body-md-regular text-gray-600">{user?.phoneNo || '010-1234-1234'}</Text>
              <AntDesign name="right" size={16} color="#9CA3AF" />
            </View>
          </TouchableOpacity>

          {/* 이메일 */}
          <TouchableOpacity 
            className="mb-3 flex-row items-center justify-between py-4 px-4 rounded-xl bg-gray-50"
            onPress={() => router.push('/')}
            activeOpacity={0.7}
          >
            <View className="flex-row items-center">
              <Feather name="mail" size={20} color="#6B7280" style={{ marginRight: 12 }} />
              <Text className="body-md-medium text-gray-800">이메일</Text>
            </View>
            <View className="flex-row items-center">
              <Text className="mr-2 body-md-regular text-gray-600">{user?.email || 'abc@cd.com'}</Text>
              <AntDesign name="right" size={16} color="#9CA3AF" />
            </View>
          </TouchableOpacity>
        </View>

        {/* 앱 관리 */}
        <View 
          className="mx-4 mt-6 bg-white p-6 rounded-2xl"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 3,
          }}
        >
          <Text className="mb-6 title-lg-bold text-gray-900">앱 관리</Text>
          
          {/* 언어 */}
          <TouchableOpacity 
            className="flex-row items-center justify-between py-4 px-4 rounded-xl bg-gray-50"
            onPress={() => router.push('/')}
            activeOpacity={0.7}
          >
            <View className="flex-row items-center">
              <Feather name="globe" size={20} color="#6B7280" style={{ marginRight: 12 }} />
              <Text className="body-md-medium text-gray-800">언어</Text>
            </View>
            <View className="flex-row items-center">
              <Text className="mr-2 body-md-regular text-primaryBlue1 font-medium">
                {user?.preferredLang === 'ko-KR' ? '한국어' : 'English'}
              </Text>
              <AntDesign name="right" size={16} color="#9CA3AF" />
            </View>
          </TouchableOpacity>
        </View>

        {/* 액션 버튼들 */}
        <View className="mx-4 mt-8 mb-8" style={{ gap: 16 }}>
          {/* 로그아웃 버튼 */}
          <TouchableOpacity
            className="rounded-2xl bg-gray-100 py-5"
            onPress={() => setShowLogoutModal(true)}
            disabled={isLoading}
            activeOpacity={0.7}
            style={{
              shadowColor: '#000',
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 4,
              elevation: 1,
            }}
          >
            <View className="flex-row items-center justify-center">
              <Feather name="log-out" size={20} color="#6B7280" />
              <Text className="ml-2 text-center body-md-medium text-gray-700">로그아웃</Text>
            </View>
          </TouchableOpacity>

          {/* 회원탈퇴 버튼 */}
          <TouchableOpacity
            className="rounded-2xl bg-red-50 py-5 border border-red-100"
            onPress={() => setShowDeleteAccountModal(true)}
            activeOpacity={0.7}
          >
            <View className="flex-row items-center justify-center">
              <Feather name="user-x" size={20} color="#DC2626" />
              <Text className="ml-2 text-center body-md-medium text-red-600">회원탈퇴</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* 로그아웃 확인 모달 */}
      <AlertModal
        isVisible={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        title="로그아웃"
        variant="double-confirm-btn"
        confirmText="로그아웃"
        cancelText="취소"
        onConfirm={handleLogout}
      >
        <Text className="body-md-regular text-gray-700">
          정말 로그아웃 하시겠습니까?
        </Text>
      </AlertModal>

      {/* 회원탈퇴 확인 모달 */}
      <AlertModal
        isVisible={showDeleteAccountModal}
        onClose={() => setShowDeleteAccountModal(false)}
        title="회원탈퇴"
        variant="double-cancel-btn"
        confirmText="탈퇴하기"
        cancelText="취소"
        onConfirm={handleDeleteAccount}
      >
        <Text className="body-md-regular text-gray-700">
          탈퇴 시 모든 데이터가 삭제되며{'\n'}
          복구할 수 없습니다.{'\n\n'}
          정말 탈퇴하시겠습니까?
        </Text>
      </AlertModal>
    </SafeAreaView>
  );
}

// ===== 기존 테스트 코드는 완전히 제거됨 =====
// 필요 시 git 히스토리에서 복구 가능
