import { SafeAreaView } from 'react-native-safe-area-context';
import { Pressable, Text, ScrollView, View } from 'react-native';
import React, { useState } from 'react';
import ModalBottom from '@/features/shared/components/layout/ModalBottom';
import { MaterialIcons } from '@expo/vector-icons';
import CheckBox from '@/features/shared/components/ui/CheckBox';
import { router } from 'expo-router';

// ✅ 커스텀 버튼 컴포넌트 import
import { Button } from '@/features/shared/components/ui/Button';

export default function TestScreen() {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const closeModal = () => setIsModalVisible(false);
  const [checked, setChecked] = useState(false);
  const onToggle = () => setChecked(!checked);
  const icon = <CheckBox checked={checked} onToggle={onToggle} />;

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
      <ScrollView className="flex-1 p-4" contentContainerStyle={{ gap: 16, paddingBottom: 24 }}>
        <Text className="mb-2 title-lg-bold">컴포넌트 테스트 페이지</Text>

        {/* Variants */}
        <View className="gap-2">
          <Text className="body-sm-medium">Variants</Text>
          <Button variant="primary" size="md">
            Primary 버튼
          </Button>
          <Button variant="secondary" size="md">
            Secondary 버튼
          </Button>
          <Button variant="danger" size="md">
            Danger 버튼
          </Button>
        </View>

        {/* Sizes */}
        <View className="gap-2">
          <Text className="body-sm-medium">Sizes</Text>
          <Button variant="primary" size="sm">
            Small 버튼
          </Button>
          <Button variant="primary" size="md">
            Medium 버튼
          </Button>
          <Button variant="primary" size="lg">
            Large 버튼
          </Button>
        </View>

        {/* Full Width */}
        <View className="gap-2">
          <Text className="body-sm-medium">Full Width</Text>
          <Button variant="primary" size="md" fullWidth>
            전체 너비 버튼
          </Button>
        </View>

        {/* Half Width */}
        <View className="gap-2">
          <Text className="body-sm-medium">Half Width</Text>

          {/* Small */}
          <View className="flex-row gap-2">
            <Button variant="secondary" size="sm" className="flex-1">
              취소 (sm)
            </Button>
            <Button variant="primary" size="sm" className="flex-1">
              확인 (sm)
            </Button>
          </View>

          {/* Medium */}
          <View className="flex-row gap-2">
            <Button variant="secondary" size="md" className="flex-1">
              취소 (md)
            </Button>
            <Button variant="primary" size="md" className="flex-1">
              확인 (md)
            </Button>
          </View>

          {/* Large */}
          <View className="flex-row gap-2">
            <Button variant="secondary" size="lg" className="flex-1">
              취소 (lg)
            </Button>
            <Button variant="primary" size="lg" className="flex-1">
              확인 (lg)
            </Button>
          </View>
        </View>

        {/* Disabled & Loading */}
        <View className="gap-2">
          <Text className="body-sm-medium">Disabled & Loading</Text>
          <Button variant="primary" size="md" disabled>
            비활성화 버튼
          </Button>
          <Button variant="primary" size="md" isLoading>
            로딩 중...
          </Button>
        </View>

        {/* 모달 열기 버튼 */}
        <Pressable
          className="mt-4 items-center rounded-lg bg-green-500 px-8 py-4"
          onPress={() => setIsModalVisible(true)}
        >
          <Text className="text-lg font-semibold text-white">모달 열기 (아이콘)</Text>
        </Pressable>

        {/* 페이지 이동 예시 */}
        <Pressable onPress={() => router.push('/common/LoadingPage')}>
          <Text className="text-blue-500">로딩페이지로 이동</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/common/CompletePage')}>
          <Text className="text-blue-500">완료페이지로 이동</Text>
        </Pressable>
      </ScrollView>

      {/* 아이콘이 있는 모달 예시 */}
      <ModalBottom
        isVisible={isModalVisible}
        onClose={closeModal}
        title="전체 모두 동의"
        icon={icon}
      >
        <View className="flex flex-col gap-4">
          <Pressable className="flex-row items-center justify-between rounded-lg bg-gray-50 p-4">
            <Text className="font-medium text-gray-700">거래 알림</Text>
            <MaterialIcons name="toggle-on" size={24} color="#4F46E5" />
          </Pressable>

          <Pressable className="flex-row items-center justify-between rounded-lg bg-gray-50 p-4">
            <Text className="font-medium text-gray-700">마케팅 수신 동의</Text>
            <MaterialIcons name="toggle-off" size={24} color="#9CA3AF" />
          </Pressable>
        </View>
      </ModalBottom>
    </SafeAreaView>
  );
}
