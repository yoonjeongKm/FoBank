import { MaterialIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';

import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
import { Button } from '@/features/shared/components/ui/button/Button';
import CheckBox from '@/features/shared/components/ui/CheckBox/CheckBox';
import { Tag } from '@/features/shared/components/ui/Tag/Tag';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function TestPage() {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const closeModal = () => setIsModalVisible(false);
  const [checked, setChecked] = useState(false);
  const onToggle = () => setChecked(!checked);
  const icon = <CheckBox checked={checked} onToggle={onToggle} />;

  // 태그 상태 관리
  // 실제 사용할때는 이렇게 만약 클릭된 태그라면 배열에 추가, 취소되면 배열에서 삭제 이런식으로 구상해주면 될듯
  const [tags, setTags] = useState([
    { text: 'React', cancel: true },
    { text: 'Native', cancel: true },
    { text: 'Expo', cancel: false },
    { text: 'Tailwind', cancel: false },
  ]);

  const handleRemoveTag = (text: string) => {
    setTags((prev) => prev.filter((tag) => tag.text !== text));
  };

  return (
    <SafeAreaView className="flex-1 bg-transparent">
      <ScrollView className="flex-1 p-4" contentContainerStyle={{ gap: 16, paddingBottom: 24 }}>
        <Text className="mb-2 title-lg-bold">컴포넌트 테스트 페이지</Text>

        {/* Variants */}
        <View className="gap-2">
          <Text className="body-sm-medium">Variants</Text>
          <Button variant="primary" size="md">
            <Text className="body-md-bold">Primary 버튼</Text>
          </Button>
          <Button variant="secondary" size="md">
            <Text className="body-md-bold">Secondary 버튼</Text>
          </Button>
          <Button variant="danger" size="md">
            <Text className="body-md-bold">Danger 버튼</Text>
          </Button>
        </View>

        {/* Sizes */}
        <View className="gap-2">
          <Text className="body-sm-medium">Sizes</Text>
          <Button variant="primary" size="sm">
            <Text className="body-sm-bold">Small 버튼</Text>
          </Button>
          <Button variant="primary" size="md">
            <Text className="body-md-bold">Medium 버튼</Text>
          </Button>
          <Button variant="primary" size="lg">
            <Text className="title-lg-bold">Large 버튼</Text>
          </Button>
        </View>

        {/* Full Width */}
        <View className="gap-2">
          <Text className="body-sm-medium">Full Width</Text>
          <Button variant="primary" size="md" fullWidth>
            <Text className="body-md-bold">전체 너비 버튼</Text>
          </Button>
        </View>

        {/* Half-Width */}
        <View className="gap-2">
          <Text className="body-sm-medium">Half Width</Text>
          <View className="flex-row gap-2">
            <Button variant="secondary" size="sm" className="flex-1">
              <Text className="body-sm-bold">취소</Text>
            </Button>
            <Button variant="primary" size="sm" className="flex-1">
              <Text className="body-sm-bold">확인</Text>
            </Button>
          </View>
        </View>

        {/* Disabled & Loading */}
        <View className="gap-2">
          <Text className="body-sm-medium">Disabled & Loading</Text>
          <Button variant="primary" size="md" disabled>
            <Text className="body-md-bold">비활성화 버튼</Text>
          </Button>
          <Button variant="primary" size="md" isLoading>
            <Text className="body-md-bold">로딩 중...</Text>
          </Button>
        </View>

        {/* Tag */}
        <View className="gap-2">
          <Text className="body-sm-medium">Tag</Text>
          <View className="flex-row flex-wrap gap-2">
            {tags.map((tag) => (
              <Tag
                key={tag.text}
                text={tag.text}
                cancel={tag.cancel}
                onCancel={tag.cancel ? () => handleRemoveTag(tag.text) : undefined}
              />
            ))}
          </View>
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
        <Pressable onPress={() => router.push('/common/SplashPage')}>
          <Text className="text-blue-500">스플래시페이지로 이동</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/common/OnboardingPage')}>
          <Text className="text-blue-500">회원가입 페이지로 이동</Text>
        </Pressable>
        <Pressable onPress={() => router.push('/user/AssetLinkPage')}>
          <Text className="text-blue-500">자산 연결 페이지로 이동</Text>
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
