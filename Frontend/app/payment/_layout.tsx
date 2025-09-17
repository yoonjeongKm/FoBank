import { Stack } from 'expo-router';

export default function PaymentLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="CardSelectPage"
        options={{
          headerShown: false,
          title: '[id] 화면',
        }}
      />
      <Stack.Screen
        name="PayCompletePage"
        options={{
          headerShown: false,
          title: '[id] 화면',
        }}
      />
      <Stack.Screen
        name="QrScannerPage"
        options={{
          headerShown: false,
          title: '[id] 화면',
        }}
      />
      <Stack.Screen
        name="VerificationPage"
        options={{
          headerShown: false,
          title: '[id] 화면',
        }}
      />
    </Stack>
  );
}
