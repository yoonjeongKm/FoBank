import { Stack } from 'expo-router';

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
    </Stack>
  );
}
