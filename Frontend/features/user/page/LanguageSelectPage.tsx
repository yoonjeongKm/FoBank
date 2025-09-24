import { useState, useEffect } from 'react';
import { View, Text, Pressable, Image } from 'react-native';
import { router } from 'expo-router'; // 페이지 이동
import SignupLayout from '@/features/user/components/layout/SignupLayout';
import { useSignupStore } from '@/features/user/store/useSignupStore';
import CheckBox from '@/features/shared/components/ui/CheckBox/CheckBox';
import ModalBottom from '@/features/shared/components/layout/modal-bottom/ModalBottom';
import AgreementModal from '@/features/user/components/layout/AgreementModal';
import { COMMON_AGREEMENTS } from '@/features/user/constants/common.agreements'; // 📌 통합 동의 모달 전용으로 변경

// ===============================
// 언어 타입 정의 및 데이터
// ===============================
type LanguageCode = 'ko-KR' | 'en-US' | 'zh-CN';

// 선택 가능한 언어 목록 (언어 코드, 라벨, 국기 이미지)
const languages = [
  { code: 'ko-KR' as LanguageCode, label: '한국어', flag: require('@/assets/png/kr.png') },
  { code: 'en-US' as LanguageCode, label: '영어', flag: require('@/assets/png/us.png') },
  { code: 'zh-CN' as LanguageCode, label: '중국어', flag: require('@/assets/png/cn.png') },
];

export default function LanguageSelectPage() {
  // ===============================
  // Zustand store 상태/액션
  // ===============================
  const selectedLang = useSignupStore((s) => s.user.preferredLang) as LanguageCode | undefined; // 선택된 언어
  const setUserField = useSignupStore((s) => s.setUserField); // 유저 정보 업데이트 액션
  const agreements = useSignupStore((s) => s.agreements); // 현재 약관 동의 상태
  const setAgreements = useSignupStore((s) => s.setAgreements); // 약관 목록 세팅 액션
  const toggleAgreement = useSignupStore((s) => s.toggleAgreement); // 개별 약관 동의 토글
  const toggleAllAgreements = useSignupStore((s) => s.toggleAllAgreements); // 전체 약관 동의 토글

  // ===============================
  // 로컬 상태
  // ===============================
  const [isAgreementVisible, setAgreementVisible] = useState(false); // 약관 모달 표시 여부

  // ===============================
  // 초기화 로직
  // ===============================
  // 페이지 진입 시 약관 데이터가 비어 있으면 COMMON_AGREEMENTS로 초기 세팅
  useEffect(() => {
    if (agreements.length === 0) {
      setAgreements(COMMON_AGREEMENTS);
    }
  }, [agreements.length, setAgreements]);

  // 약관 동의 완료 후 이동할 경로
  const nextPath = '/user/NameInputPage' as const;

  // ===============================
  // UI 렌더링
  // ===============================
  return (
    <>
      {/* 상단 레이아웃 (공통 회원가입 레이아웃 사용) */}
      <SignupLayout
        title={'FoBank에서\n어떤 언어를 쓸까요?'} // 줄바꿈 포함 타이틀
        buttonText="언어 선택하기"
        isButtonDisabled={!selectedLang} // 언어를 선택하지 않으면 버튼 비활성화
        onPress={() => {
          console.log('선택된 언어 코드:', selectedLang);
          setAgreementVisible(true); // 약관 동의 모달 열기
        }}
      >
        {/* 언어 선택 영역 */}
        <View className="mt-6 space-y-3">
          {languages.map((lang) => {
            const isSelected = selectedLang === lang.code;
            return (
              <Pressable
                key={lang.code}
                onPress={() => setUserField('preferredLang', lang.code)} // 언어 선택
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
          agreements={agreements} // 약관 목록
          onChange={toggleAgreement} // 개별 동의 토글 핸들러
          onChangeAll={toggleAllAgreements} // 전체 동의 토글 핸들러
          nextRoute={nextPath} // 동의 완료 시 이동할 경로
          onComplete={() => setAgreementVisible(false)} // 완료 시 모달 닫기
        />
      </ModalBottom>
    </>
  );
}
