import { Pressable, Text, ActivityIndicator } from 'react-native';
import clsx from 'clsx';

/**
 * Button 컴포넌트 Props
 * - children: 버튼 안에 들어갈 텍스트(혹은 컴포넌트)
 * - variant: 버튼 색상 스타일 (primary | secondary | danger)
 * - size: 버튼 크기 (sm | md | lg)
 * - fullWidth: true → 부모 너비 100% 채움 / false → 내용 크기만큼만 차지
 * - isLoading: true → 로딩 스피너 표시
 * - disabled: true → 버튼 비활성화 (opacity 50%)
 * - onPress: 버튼 클릭 이벤트 핸들러
 * - className: Tailwind 클래스 추가 (외부에서 커스터마이징 가능)
 * - <Text></Text> 태그에 className 으로 text의 사이즈를 정하고 감싸서 사용하는거를 추천
 * * ex ) <Text className="body-md-bold">Medium 버튼</Text>
 */
type ButtonProps = {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  isLoading?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  className?: string;
};

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  isLoading,
  disabled,
  onPress,
  className,
}: ButtonProps) {
  // 버튼 기본 스타일 (공통)
  const baseStyles = 'rounded-xl flex items-center justify-center';

  // 버튼 크기별 스타일
  const sizeStyles = {
    sm: 'px-3 py-2 text-sm', // 작은 버튼
    md: 'px-4 py-3 text-base', // 보통 버튼
    lg: 'px-5 py-4 text-lg', // 큰 버튼
  }[size];

  // 버튼 색상 스타일 (variant)
  const variantStyles = {
    primary: 'bg-primaryBlue1 text-white', // 파랑 배경, 흰색 텍스트
    secondary: 'bg-customGray2 text-black', // 회색 배경, 검정 텍스트
    danger: 'bg-errorColor text-white', // 빨강 배경, 흰색 텍스트
  }[variant];

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || isLoading}
      className={clsx(
        baseStyles,
        sizeStyles,
        variantStyles,
        fullWidth && 'w-full', // true일 경우 부모 너비 100% 차지
        // false일 경우: padding만 적용되고 버튼 너비는 "내용(children)"에 맞게 자동 결정
        disabled && 'opacity-50',
        className,
      )}
    >
      {isLoading ? (
        // 로딩 상태일 경우 스피너 표시
        <ActivityIndicator color="#fff" />
      ) : (
        // 기본 버튼 텍스트
        <Text className="font-medium">{children}</Text>
      )}
    </Pressable>
  );
}
