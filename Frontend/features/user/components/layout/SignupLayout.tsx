import { Text, View, KeyboardAvoidingView, Platform } from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { router, Href } from 'expo-router';
import { Button } from '@/features/shared/components/ui/button/Button';
import type { ReactNode } from 'react';

interface SignupLayoutProps {
  title: string;
  subTitle?: string;
  buttonText: string;
  nextRoute?: Href;
  onPress?: () => void;
  children?: ReactNode;
  isButtonDisabled?: boolean;
}

// 회원가입 공통 레이아웃
export default function SignupLayout({
  title,
  subTitle,
  buttonText,
  nextRoute,
  onPress,
  children,
  isButtonDisabled = false,
}: SignupLayoutProps) {
  const insets = useSafeAreaInsets();

  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 0}
    >
      <SafeAreaView className=" flex-1 bg-white px-7 py-10" edges={['bottom']}>
        {/* 본문 */}
        <View className="flex-1">
          <Text className="title-xl-bold">{title}</Text>
          {subTitle && <Text className="pt-2 text-customGray1 body-sm-medium">{subTitle}</Text>}
          <View className="mt-3">{children}</View>
        </View>

        {/* 버튼 */}
        <View className="mb-6 mt-10">
          <Button
            fullWidth
            disabled={isButtonDisabled}
            onPress={onPress ?? (() => nextRoute && router.push(nextRoute))}
          >
            <Text className="text-white body-md-bold">{buttonText}</Text>
          </Button>
        </View>
      </SafeAreaView>
    </KeyboardAvoidingView>
  );
}
