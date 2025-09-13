import { SafeAreaView } from 'react-native-safe-area-context';
import { Pressable, Text, TouchableOpacity, View } from 'react-native';
import React, { useState } from 'react';
import ModalBottom from '@/features/shared/components/layout/ModalBottom';
import { MaterialIcons } from '@expo/vector-icons';
import CheckBox from '@/features/shared/components/ui/CheckBox';
import { router } from 'expo-router';

export default function TestScreen() {
  const [isModalVisible, setIsModalVisible] = useState(false);
  const closeModal = () => setIsModalVisible(false);
  const [checked, setChecked] = useState(false);
  const onToggle = () => setChecked(!checked);
  const icon = <CheckBox checked={checked} onToggle={onToggle}></CheckBox>;

  return (
    <View className={'flex-1'}>
      <Text>테스트 화면</Text>
      <TouchableOpacity
        className="rounded-lg bg-green-500 px-8 py-4"
        onPress={() => setIsModalVisible(true)}
      >
        <Text className="text-lg font-semibold text-white">모달 열기 (아이콘)</Text>
      </TouchableOpacity>
      <Pressable onPress={() => router.push('/common/LoadingPage')}>
        <Text>로딩페이지로 이동</Text>
      </Pressable>
      <Pressable onPress={() => router.push('/common/CompletePage')}>
        <Text>완료페이지로 이동</Text>
      </Pressable>
      {/* 아이콘이 있는 모달 예시 */}
      <ModalBottom
        isVisible={isModalVisible}
        onClose={closeModal}
        title="전체 모두 동의"
        icon={icon}
      >
        {/* 아래처럼 child 넣어주면됨 */}
        <View className={'flex flex-col gap-4'}>
          <TouchableOpacity className="flex-row items-center justify-between rounded-lg bg-gray-50 p-4">
            <Text className="font-medium text-gray-700">거래 알림</Text>
            <MaterialIcons name="toggle-on" size={24} color="#4F46E5" />
          </TouchableOpacity>

          <TouchableOpacity className="flex-row items-center justify-between rounded-lg bg-gray-50 p-4">
            <Text className="font-medium text-gray-700">거래 알림</Text>
            <MaterialIcons name="toggle-on" size={24} color="#4F46E5" />
          </TouchableOpacity>
        </View>
      </ModalBottom>
    </View>
  );
}
