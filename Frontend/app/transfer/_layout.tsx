import { Stack } from 'expo-router';

export default function TransferLayout() {
  return (
    <Stack>
      <Stack.Screen
        name="TransferCheckPage"
        options={{
          headerShown: false,
          title: '',
        }}
      />
      <Stack.Screen
        name="TransferFinishPage"
        options={{
          headerShown: false,
          title: '',
        }}
      />
      <Stack.Screen
        name="TransferPage"
        options={{
          headerShown: false,
          title: '',
        }}
      />
    </Stack>
  );
}
