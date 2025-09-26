import { useQuery } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Image, Pressable, Text, View } from 'react-native';

import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
import CheckBox from '@/features/shared/components/ui/CheckBox/CheckBox';
import { getAgreementList } from '@/features/user/api/agreement.api';
import AgreementModal from '@/features/user/components/layout/AgreementModal';
import SignupLayout from '@/features/user/components/layout/SignupLayout';
import { useSignupStore } from '@/features/user/store/useSignupStore';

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
  // ===============================
  // Zustand store 상태/액션
  // ===============================
  const selectedLang = useSignupStore((s) => s.user.preferredLang) as LanguageCode | undefined;
  const setUserField = useSignupStore((s) => s.setUserField);
  const agreements = useSignupStore((s) => s.agreements);
  const setAgreements = useSignupStore((s) => s.setAgreements);
  const toggleAgreement = useSignupStore((s) => s.toggleAgreement);
  const toggleAllAgreements = useSignupStore((s) => s.toggleAllAgreements);

  // ===============================
  // 로컬 상태
  // ===============================
  const [isAgreementVisible, setAgreementVisible] = useState(false);

  // ===============================
  // 약관 목록 API 호출 (React Query)
  // ===============================
  const { data, isLoading, isError } = useQuery({
    queryKey: ['agreements'], // 캐싱/리패칭을 위한 queryKey (고유 키)
    queryFn: () => getAgreementList(), // 전체 약관 목록 호출 (필수/선택 모두 포함)
  });

  // ===============================
  // API 응답 도착 시 Zustand Store 업데이트
  // ===============================
  useEffect(() => {
    if (data && data.length > 0) {
      setAgreements(
        data.map((a) => {
          // agrmCode prefix 추출
          const prefix = a.agrmCode.split('_')[0];

          // 약관 전문에서 title/content 분리 (예시: "서비스 이용약관 동의: 본 서비스는...")
          const [title, ...rest] = a.agrmContent.split('동의');
          const content = rest.join('동의').trim();

          return {
            ...a,
            prefix, // COMMON, ASSET, TRANSFER ...
            title: title.trim(), // 앞부분 제목
            content, // 나머지 전문
            isAgreed: false, // 초기 상태
            agreedAt: '', // 초기 상태
          };
        }),
      );
    }
  }, [data, setAgreements]);

  // 약관 동의 완료 후 이동할 경로
  const nextPath = '/user/NameInputPage' as const;

  // ===============================
  // UI 렌더링
  // ===============================
  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color="#007AFF" />
        <Text className="mt-2 text-gray-600">Loading terms...</Text>
      </View>
    );
  }

  if (isError) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text className="text-red-500">Failed to load terms. Please try again.</Text>
      </View>
    );
  }

  return (
    <>
      {/* 상단 레이아웃 */}
      <SignupLayout
        title={'What language would you like\nto use in FoBank?'}
        buttonText="Select Language"
        isButtonDisabled={!selectedLang}
        onPress={() => setAgreementVisible(true)}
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
          agreements={agreements}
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
