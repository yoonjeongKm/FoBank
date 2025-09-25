import { Stack } from 'expo-router';
//import AssetLinkPage from '@/features/user/page/AssetLinkPage';

export default function UserLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="PhoneAuthPage"
        options={{
          headerShown: false,
          title: '핸드폰 인증 화면',
        }}
      />
      <Stack.Screen
        name="LanguageSelectPage"
        options={{
          headerShown: false,
          title: '서비스 언어 선택 화면',
        }}
      />
      <Stack.Screen
        name="NameInputPage"
        options={{
          headerShown: false,
          title: '이름 입력 화면',
        }}
      />
      <Stack.Screen
        name="EmailInputPage"
        options={{
          headerShown: false,
          title: '이메일 입력 화면',
        }}
      />
      <Stack.Screen
        name="ForeignerIdAuthPage"
        options={{
          headerShown: false,
          title: '외국인 등록증 인증 화면',
        }}
      />
      <Stack.Screen
        name="AssetLinkPage"
        options={{
          headerShown: false,
          title: '자산 연결 사작 화면',
        }}
      />
      <Stack.Screen
        name="ConnectAllAssetsPage"
        options={{
          headerShown: false,
          title: '나의 자산 리스트, 주계좌 주카드 선택',
        }}
      />
    </Stack>
  );
}
