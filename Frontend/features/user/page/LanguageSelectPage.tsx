import { useEffect, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';

import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
import CheckBox from '@/features/shared/components/ui/CheckBox/CheckBox';
import AgreementModal from '@/features/user/components/layout/AgreementModal';
import SignupLayout from '@/features/user/components/layout/SignupLayout';
import { useSignupStore } from '@/features/user/store/useSignupStore';
import { useAuthStore } from '@/features/shared/store/authStore';
import { updateUserInfo } from '@/features/user/api/auth.api';

// ===============================
// 언어 타입 정의 및 데이터
// ===============================
type LanguageCode = 'ko-KR' | 'en-US' | 'zh-CN';

// 선택 가능한 언어 목록
const languages = [
  { code: 'ko-KR' as LanguageCode, label: 'Korean', flag: require('@/assets/png/kr.png') },
  { code: 'en-US' as LanguageCode, label: 'English', flag: require('@/assets/png/us.png') },
  { code: 'zh-CN' as LanguageCode, label: 'Chinese', flag: require('@/assets/png/cn.png') },
];

export default function LanguageSelectPage() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const isEditMode = params.mode === 'edit'; // 수정 모드인지 확인
  
  const { user: authUser, setUserInfo } = useAuthStore(); // 현재 로그인된 사용자 정보
  
  // ===============================
  // Zustand store 상태/액션
  // ===============================
  const selectedLang = useSignupStore((s) => s.user.preferredLang) as LanguageCode | undefined;
  const setUserField = useSignupStore((s) => s.setUserField);

  // 수정 모드일 때만 기존 사용자 언어 설정 초기화
  useEffect(() => {
    if (isEditMode && authUser?.preferredLang) {
      setUserField('preferredLang', authUser.preferredLang);
    }
  }, [isEditMode, authUser, setUserField]);

  // ===============================
  // 로컬 상태
  // ===============================
  const [isAgreementVisible, setAgreementVisible] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);


  // 약관 동의 완료 후 이동할 경로
  const nextPath = '/user/NameInputPage' as const;

  // ===============================
  // UI 렌더링
  // ===============================

  return (
    <>
      {/* 상단 레이아웃 */}
      <SignupLayout
        title={isEditMode ? 'Select your preferred\nlanguage' : 'What language would you like\nto use in FoBank?'}
        buttonText={isEditMode ? (saveLoading ? "Saving..." : "Save") : "Select Language"}
        isButtonDisabled={!selectedLang || saveLoading}
        onPress={async () => {
          if (isEditMode && selectedLang) {
            try {
              setSaveLoading(true);
              
              // 회원정보 수정 API 호출
              const response = await updateUserInfo({
                preferredLang: selectedLang,
              });
              
              console.log('✅ 언어 설정 수정 성공:', response);
              
              // Zustand 상태 업데이트
              if (authUser) {
                setUserInfo({
                  ...authUser,
                  preferredLang: selectedLang,
                });
              }
              
              router.back(); // 마이페이지로 돌아가기
            } catch (error: any) {
              console.error('❌ 언어 설정 수정 실패:', error);
              
              // HTTP 상태 코드별 에러 메시지 처리 - 현재는 콘솔 로그만
              if (error.response?.status === 409) {
                console.warn('Same language already selected');
                // 같은 언어를 선택한 경우에는 성공으로 처리하고 돌아가기
                router.back();
                return;
              }
              
              // TODO: 에러 처리 UI 추가 (Toast나 Alert 표시)
            } finally {
              setSaveLoading(false);
            }
          } else {
            // 회원가입 플로우에서는 약관 동의 모달 표시
            setAgreementVisible(true);
          }
        }}
      >
        {/* 언어 선택 영역 */}
        <View className="mt-6 space-y-3">
          {languages.map((lang) => {
            const isSelected = selectedLang === lang.code;
            return (
              <Pressable
                key={lang.code}
                onPress={() => setUserField('preferredLang', lang.code)}
                className={`mb-3 flex-row items-center rounded-lg border p-3
                  ${isSelected ? 'border-primaryBlue1 bg-primaryBlue1/5' : 'border-customGray2'}`}
              >
                {/* 국기 아이콘 */}
                <Image
                  source={lang.flag}
                  className="mr-3 h-6 w-6 rounded-full"
                  resizeMode="cover"
                />

                {/* 언어 라벨 */}
                <Text className="flex-1 text-black body-md-medium">{lang.label}</Text>

                {/* 체크박스 */}
                <CheckBox
                  checked={isSelected}
                  onToggle={() => setUserField('preferredLang', lang.code)}
                  size={20}
                />
              </Pressable>
            );
          })}
        </View>
      </SignupLayout>

      {/* 약관 동의 모달 */}
      <ModalBottom
        isVisible={isAgreementVisible}
        onClose={() => setAgreementVisible(false)}
        title="Terms Agreement"
      >
        <AgreementModal
          nextRoute={nextPath}
          onComplete={() => setAgreementVisible(false)}
          filterPrefixes={['COMMON']}
        />
      </ModalBottom>
    </>
  );
}
