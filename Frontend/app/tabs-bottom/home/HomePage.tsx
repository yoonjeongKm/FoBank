import React, { useState } from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Text, View, TouchableOpacity, ScrollView } from 'react-native';
import { MaterialIcons, AntDesign } from '@expo/vector-icons';
import ModalBottom from '@/components/common/ModalBottom';

export default function HomeScreen() {
  const [isModalVisible, setIsModalVisible] = useState(false);

  const openModal = () => setIsModalVisible(true);
  const closeModal = () => setIsModalVisible(false);

  const handleButtonPress = () => {
    console.log('버튼이 클릭되었습니다!');
    closeModal();
  };

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="flex-1 items-center justify-center px-6">
        <Text className="mb-8 text-2xl font-bold text-gray-900">메인 홈 화면</Text>

        <TouchableOpacity
          className="rounded-lg bg-green-500 px-8 py-4"
          onPress={() => setIsModalVisible(true)}
        >
          <Text className="text-lg font-semibold text-white">모달 열기 (아이콘)</Text>
        </TouchableOpacity>
      </View>

      {/* 아이콘이 있는 모달 예시 */}
      <ModalBottom
        isVisible={isModalVisible}
        onClose={closeModal}
        title="알림 설정"
        icon={<AntDesign name="notification" size={40} color="#4F46E5" />}
        buttonText="설정 완료"
        onButtonPress={() => {
          console.log('알림 설정 완료');
          closeModal();
        }}
        snapPoints={['50%', '90%']}
      >
        <View className="space-y-4">
          <Text className="mb-4 text-center text-gray-600"></Text>

          <View className="space-y-3">
            <TouchableOpacity className="flex-row items-center justify-between rounded-lg bg-gray-50 p-4">
              <Text className="font-medium text-gray-700">거래 알림</Text>
              <MaterialIcons name="toggle-on" size={24} color="#4F46E5" />
            </TouchableOpacity>
          </View>
        </View>
      </ModalBottom>
    </SafeAreaView>
  );
}
