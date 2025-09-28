import { useEffect, useState } from 'react';
import { Image, Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { useQuery } from '@tanstack/react-query';

import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
import CheckBox from '@/features/shared/components/ui/CheckBox/CheckBox';
import AgreementModal from '@/features/user/components/layout/AgreementModal';
import SignupLayout from '@/features/user/components/layout/SignupLayout';
import { useSignupStore } from '@/features/user/store/useSignupStore';
import { useAuthStore } from '@/features/shared/store/authStore';
import { updateUserInfo } from '@/features/user/api/auth.api';
import { getAgreementList } from '@/features/user/api/agreement.api';

// ===============================
// 언어 타입 정의 및 데이터
// ===============================
type LanguageCode = 'ko-KR' | 'en-US' | 'zh-CN';

const languages = [
  { code: 'ko-KR' as LanguageCode, label: 'Korean', flag: require('@/assets/png/kr.png') },
  { code: 'en-US' as LanguageCode, label: 'English', flag: require('@/assets/png/us.png') },
  { code: 'zh-CN' as LanguageCode, label: 'Chinese', flag: require('@/assets/png/cn.png') },
];

export default function LanguageSelectPage() {
  const params = useLocalSearchParams<{ mode?: string }>();
  const isEditMode = params.mode === 'edit';

  const { user: authUser, setUserInfo } = useAuthStore();

  // ✅ Zustand store
  const selectedLang = useSignupStore((s) => s.user.preferredLang) as LanguageCode | undefined;
  const setUserField = useSignupStore((s) => s.setUserField);
  const agreements = useSignupStore((s) => s.agreements);
  const setAgreements = useSignupStore((s) => s.setAgreements);
  const toggleAgreement = useSignupStore((s) => s.toggleAgreement);
  const toggleAllAgreements = useSignupStore((s) => s.toggleAllAgreements);

  // ✅ 약관 목록 가져오기
  const { data } = useQuery({
    queryKey: ['agreements'],
    queryFn: () => getAgreementList(),
  });

  useEffect(() => {
    if (data && data.length > 0) {
      setAgreements(
        data.map((a) => {
          const prefix = a.agrmCode.split('_')[0];
          const [title, ...rest] = a.agrmContent.split('Agree');
          const content = rest.join('Agree').trim();

          return {
            ...a,
            prefix,
            title: title.trim(),
            content,
            isAgreed: false,
            agreedAt: '',
          };
        }),
      );
    }
  }, [data, setAgreements]);

  // ===============================
  // 수정 모드: 기존 언어 초기화
  // ===============================
  useEffect(() => {
    if (isEditMode && authUser?.preferredLang) {
      setUserField('preferredLang', authUser.preferredLang);
    }
  }, [isEditMode, authUser, setUserField]);

  const [isAgreementVisible, setAgreementVisible] = useState(false);
  const [saveLoading, setSaveLoading] = useState(false);
  const nextPath = '/user/NameInputPage' as const;

  return (
    <>
      <SignupLayout
        title={
          isEditMode
            ? 'Select your preferred\nlanguage'
            : 'What language would you like\nto use in FoBank?'
        }
        buttonText={isEditMode ? (saveLoading ? 'Saving...' : 'Save') : 'Select Language'}
        isButtonDisabled={!selectedLang || saveLoading}
        onPress={async () => {
          if (isEditMode && selectedLang) {
            try {
              setSaveLoading(true);
              const response = await updateUserInfo({ preferredLang: selectedLang });
              console.log('✅ 언어 설정 수정 성공:', response);

              if (authUser) {
                setUserInfo({ ...authUser, preferredLang: selectedLang });
              }
              router.back();
            } catch (error: any) {
              console.error('❌ 언어 설정 수정 실패:', error);
              if (error.response?.status === 409) {
                console.warn('Same language already selected');
                router.back();
                return;
              }
            } finally {
              setSaveLoading(false);
            }
          } else {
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
                <Image
                  source={lang.flag}
                  className="mr-3 h-6 w-6 rounded-full"
                  resizeMode="cover"
                />
                <Text className="flex-1 text-black body-md-medium">{lang.label}</Text>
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
          agreements={agreements} // ✅ 이제 store 값 전달
          onChange={toggleAgreement}
          onChangeAll={toggleAllAgreements}
          nextRoute={nextPath}
          onComplete={() => setAgreementVisible(false)}
          filterPrefixes={['COMMON']}
        />
      </ModalBottom>
    </>
  );
}
