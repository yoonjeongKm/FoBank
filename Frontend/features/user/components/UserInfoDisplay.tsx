import React from 'react';
import { Text, View, ActivityIndicator } from 'react-native';
import { useUserInfoFromStore } from '@/features/user/hooks/useUserInfo';

/**
 * 사용자 정보 표시 컴포넌트
 * - AuthStore 및 최신 사용자 정보를 표시
 * - 자동 refetch 및 캐시 기능 포함
 */
export default function UserInfoDisplay() {
    const { user, isLoading } = useUserInfoFromStore();

    if (isLoading) {
        return (
            <View className="py-4 px-6">
                <ActivityIndicator size="small" color="#6B7280" />
                <Text className="mt-2 text-center text-gray-500 body-sm-regular">
                    사용자 정보 로딩 중...
                </Text>
            </View>
        );
    }

    if (!user) {
        return (
            <View className="py-4 px-6">
                <Text className="text-center text-gray-400 body-sm-regular">
                    사용자 정보가 없습니다
                </Text>
            </View>
        );
    }

    return (
        <View className="py-4 px-6 bg-white rounded-lg shadow-sm">
            <Text className="text-lg font-semibold text-gray-900 mb-2">
                {user.fullNm}
            </Text>
            <Text className="text-sm text-gray-600 mb-1">이메일: {user.email}</Text>
            <Text className="text-sm text-gray-600 mb-1">휴대폰: {user.phoneNo}</Text>
            <Text className="text-sm text-gray-600 mb-1">언어: {user.preferredLang}</Text>
            {user.primaryAcctId && (
                <Text className="text-sm text-gray-600 mb-1">
                    주계좌 ID: {user.primaryAcctId}
                </Text>
            )}
            {user.primaryCardId && (
                <Text className="text-sm text-gray-600">
                    주카드 ID: {user.primaryCardId}
                </Text>
            )}
        </View>
    );
}
