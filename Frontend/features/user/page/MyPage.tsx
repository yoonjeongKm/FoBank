import { AntDesign, Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { ScrollView, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AlertModal from '@/features/shared/components/layout/alert-modal/AlertModal';
import MainHeader from '@/features/shared/components/layout/main-header/MainHeader';
import { useAuthStore } from '@/features/shared/store/authStore';
import { logout, updateUserInfo } from '@/features/user/api/auth.api';
import type { UpdateUserRequestDTO } from '@/features/user/types/updateUser.request.dto';

export default function MyPage() {
  const { user, clearAuth } = useAuthStore();
  const [isLoading, setIsLoading] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const [showForeignIdWarningModal, setShowForeignIdWarningModal] = useState(false);

  // 로그아웃 처리
  const handleLogout = async () => {
    try {
      setIsLoading(true);
      await logout(); // logout() 안에서 이미 clearAuth() 호출됨
      router.replace('/common/SplashPage');
    } catch (error) {
      console.error('로그아웃 실패:', error);
      router.replace('/common/SplashPage');
    } finally {
      setIsLoading(false);
      setShowLogoutModal(false);
    }
  };

  // 회원탈퇴 확인 모달 표시
  const handleDeleteAccount = () => {
    setShowDeleteAccountModal(true);
  };

  // 회원탈퇴 PIN 입력 페이지로 이동
  const handleDeleteAccountConfirm = () => {
    setShowDeleteAccountModal(false);
    router.push('/payment/VerificationPage?mode=delete');
  };

  // 회원정보 수정 처리
  const handleUpdateUserInfo = async (updateData: UpdateUserRequestDTO) => {
    try {
      setIsLoading(true);
      console.log('🔄 회원정보 수정 요청:', updateData);

      const response = await updateUserInfo(updateData);
      console.log('✅ 회원정보 수정 성공:', response);

      // 성공 시 사용자 정보 다시 불러오기
      // TODO: 상태 업데이트 로직 추가 또는 리로드
    } catch (error) {
      console.error('❌ 회원정보 수정 실패:', error);
      // TODO: 에러 처리 UI 추가
    } finally {
      setIsLoading(false);
    }
  };

  const formatBirthDate = (dateString: string | undefined) => {
    if (!dateString) return '';
    // YYYYMMDD -> YYYY.MM.DD 형식으로 변환
    return dateString.replace(/(\d{4})(\d{2})(\d{2})/, '$1.$2.$3');
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50" edges={['top']}>
      <MainHeader mainTitle={<Text className="text-gray-900 title-xl-bold">My Profile</Text>} />

      <ScrollView
        className="flex-1"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: 8, paddingBottom: 32 }}
      >
        {/* 프로필 섹션 */}
        <View
          className="mx-4 mt-4 rounded-2xl bg-white p-6"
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
            <Text
              className="mb-2 text-gray-900 title-xl-bold"
              numberOfLines={1}
              ellipsizeMode="tail"
            >
              {user?.fullNm || 'User'}
            </Text>
            <Text className="text-gray-500 body-md-regular" numberOfLines={1} ellipsizeMode="tail">
              {user?.email}
            </Text>
          </View>
        </View>

        {/* 내 정보 관리 */}
        <View
          className="mx-4 mt-6 rounded-2xl bg-white p-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 3,
          }}
        >
          <Text className="mb-6 text-gray-900 title-lg-bold">Personal Information</Text>

          {/* Name */}
          <TouchableOpacity
            className="mb-3 flex-row items-center justify-between rounded-xl bg-gray-50 px-4 py-4"
            onPress={() => router.push('/user/NameInputPage?mode=edit')}
            activeOpacity={0.7}
          >
            <View className="flex-row items-center">
              <Feather name="user" size={20} color="#6B7280" style={{ marginRight: 12 }} />
              <Text className="text-gray-800 body-md-medium">Name</Text>
            </View>
            <AntDesign name="right" size={16} color="#9CA3AF" />
          </TouchableOpacity>

          {/* Foreign Registration */}
          <TouchableOpacity
            className="mb-3 flex-row items-center justify-between rounded-xl bg-gray-50 px-4 py-4"
            onPress={() => setShowForeignIdWarningModal(true)}
            activeOpacity={0.7}
          >
            <View className="flex-row items-center">
              <Feather name="credit-card" size={20} color="#6B7280" style={{ marginRight: 12 }} />
              <Text className="text-gray-800 body-md-medium">Foreign Registration</Text>
            </View>
          </TouchableOpacity>

          {/* Phone Number */}
          <TouchableOpacity
            className="mb-3 flex-row items-center justify-between rounded-xl bg-gray-50 px-4 py-4"
            onPress={() => router.push('/user/PhoneAuthPage?mode=edit')}
            activeOpacity={0.7}
          >
            <View className="flex-row items-center">
              <Feather name="phone" size={20} color="#6B7280" style={{ marginRight: 12 }} />
              <Text className="text-gray-800 body-md-medium">Phone Number</Text>
            </View>
            <AntDesign name="right" size={16} color="#9CA3AF" />
          </TouchableOpacity>

          {/* Email */}
          <TouchableOpacity
            className="mb-3 flex-row items-center justify-between rounded-xl bg-gray-50 px-4 py-4"
            onPress={() => router.push('/user/EmailInputPage?mode=edit')}
            activeOpacity={0.7}
          >
            <View className="flex-row items-center">
              <Feather name="mail" size={20} color="#6B7280" style={{ marginRight: 12 }} />
              <Text className="text-gray-800 body-md-medium">Email</Text>
            </View>
            <AntDesign name="right" size={16} color="#9CA3AF" />
          </TouchableOpacity>
        </View>

        {/* App Settings */}
        <View
          className="mx-4 mt-6 rounded-2xl bg-white p-6"
          style={{
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.1,
            shadowRadius: 8,
            elevation: 3,
          }}
        >
          <Text className="mb-6 text-gray-900 title-lg-bold">App Settings</Text>

          {/* Language */}
          <TouchableOpacity
            className="flex-row items-center justify-between rounded-xl bg-gray-50 px-4 py-4"
            onPress={() => router.push('/user/LanguageSelectPage?mode=edit')}
            activeOpacity={0.7}
          >
            <View className="flex-row items-center">
              <Feather name="globe" size={20} color="#6B7280" style={{ marginRight: 12 }} />
              <Text className="text-gray-800 body-md-medium">Language</Text>
            </View>
            <View className="flex-row items-center">
              <Text
                className="mr-2 font-medium text-primaryBlue1 body-md-regular"
                numberOfLines={1}
                ellipsizeMode="tail"
              >
                {user?.preferredLang === 'ko-KR'
                  ? 'Korean'
                  : user?.preferredLang === 'en-US'
                    ? 'English'
                    : user?.preferredLang === 'zh-CN'
                      ? 'Chinese'
                      : 'English'}
              </Text>
              <AntDesign name="right" size={16} color="#9CA3AF" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Action Buttons */}
        <View className="mx-4 mb-8 mt-8" style={{ gap: 16 }}>
          {/* Logout Button */}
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
              <Text className="ml-2 text-center text-gray-700 body-md-medium">Logout</Text>
            </View>
          </TouchableOpacity>

          {/* Delete Account Button */}
          <TouchableOpacity
            className="rounded-2xl border border-red-100 bg-red-50 py-5"
            onPress={() => setShowDeleteAccountModal(true)}
            activeOpacity={0.7}
          >
            <View className="flex-row items-center justify-center">
              <Feather name="user-x" size={20} color="#DC2626" />
              <Text className="ml-2 text-center text-red-600 body-md-medium">Delete Account</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* Logout Confirmation Modal */}
      <AlertModal
        isVisible={showLogoutModal}
        onClose={() => setShowLogoutModal(false)}
        title="Logout"
        variant="double-confirm-btn"
        confirmText="Logout"
        cancelText="Cancel"
        onConfirm={handleLogout}
      >
        <Text className="text-gray-700 body-md-regular">Are you sure you want to logout?</Text>
      </AlertModal>

      {/* Delete Account Confirmation Modal */}
      <AlertModal
        isVisible={showDeleteAccountModal}
        onClose={() => setShowDeleteAccountModal(false)}
        title="Delete Account"
        variant="double-cancel-btn"
        confirmText="Delete"
        cancelText="Cancel"
        onConfirm={handleDeleteAccountConfirm}
      >
        <Text className="text-gray-700 body-md-regular">
          All your data will be permanently deleted{'\n'}
          and cannot be recovered.{'\n\n'}
          Are you sure you want to delete your account?
        </Text>
      </AlertModal>

      {/* Foreign Registration Warning Modal */}
      <AlertModal
        isVisible={showForeignIdWarningModal}
        onClose={() => setShowForeignIdWarningModal(false)}
        title="Cannot Edit"
        variant="single-confirm-btn"
        confirmText="OK"
        onConfirm={() => setShowForeignIdWarningModal(false)}
      >
        <Text className="text-gray-700 body-md-regular">
          Foreign Registration information{'\n'}
          cannot be modified.{'\n\n'}
          Please contact customer service{'\n'}
          if you need to update this information.
        </Text>
      </AlertModal>
    </SafeAreaView>
  );
}
