import { useState, useEffect } from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import { router } from 'expo-router'; // 페이지 이동
import SignupLayout from '@/features/user/components/layout/SignupLayout';
import { useSignupStore } from '@/features/user/store/useSignupStore';
import CheckBox from '@/features/shared/components/ui/CheckBox/CheckBox';
import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
import AgreementModal from '@/features/user/components/layout/AgreementModal';
import { COMMON_AGREEMENTS } from '@/features/user/constants/common.agreements'; // 📌 통합 동의 모달 전용으로 변경

// 언어 타입 정의
type LanguageCode = 'ko-KR' | 'en-US' | 'zh-CN';

// 언어별 데이터
const languages = [
  { code: 'ko-KR' as LanguageCode, label: '한국어', flag: require('@/assets/png/kr.png') },
  { code: 'en-US' as LanguageCode, label: '영어', flag: require('@/assets/png/us.png') },
  { code: 'zh-CN' as LanguageCode, label: '중국어', flag: require('@/assets/png/cn.png') },
];

export default function LanguageSelectPage() {
  // Zustand store
  const selectedLang = useSignupStore((s) => s.user.preferredLang) as LanguageCode | undefined;
  const setUserField = useSignupStore((s) => s.setUserField);
  const agreements = useSignupStore((s) => s.agreements);
  const setAgreements = useSignupStore((s) => s.setAgreements);
  const toggleAgreement = useSignupStore((s) => s.toggleAgreement);
  const toggleAllAgreements = useSignupStore((s) => s.toggleAllAgreements);

  // 약관 모달 상태
  const [isAgreementVisible, setAgreementVisible] = useState(false);

  // 초기 약관 데이터 세팅 (통합 동의 모달 약관)
  useEffect(() => {
    if (agreements.length === 0) {
      setAgreements(COMMON_AGREEMENTS);
    }
  }, [agreements.length, setAgreements]);

  // 약관 동의 완료 후 이동할 경로
  const nextPath = '/user/NameInputPage' as const;

  return (
    <>
      <SignupLayout
        title={'FoBank에서\n어떤 언어를 쓸까요?'}
        buttonText="언어 선택하기"
        isButtonDisabled={!selectedLang}
        onPress={() => {
          console.log('선택된 언어 코드:', selectedLang);
          setAgreementVisible(true); // 약관 동의 모달 열기
        }}
      >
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

                {/* 언어 이름 */}
                <Text className="flex-1 text-black body-md-medium">{lang.label}</Text>

                {/* 체크박스 (원형) */}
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
        title="약관 동의"
      >
        <AgreementModal
          agreements={agreements}
          onChange={toggleAgreement}
          onChangeAll={toggleAllAgreements}
          nextRoute={nextPath}
          onComplete={() => setAgreementVisible(false)}
        />
      </ModalBottom>
    </>
  );
}
