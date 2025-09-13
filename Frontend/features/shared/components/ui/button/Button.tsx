import { Pressable, Text, ActivityIndicator } from 'react-native';
import clsx from 'clsx';
import { ButtonProps } from './Button.types';
import { useButtonStyles } from './useButtonStyles';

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
  const baseStyles = 'rounded-xl flex items-center justify-center';

  const { sizeStyles, variantStyles } = useButtonStyles(size, variant);

  return (
    <Pressable
      onPress={onPress}
      disabled={disabled || isLoading}
      className={clsx(
        baseStyles,
        sizeStyles,
        variantStyles,
        fullWidth && 'w-full',
        disabled && 'opacity-50',
        className,
      )}
    >
      {isLoading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text className="font-medium">{children}</Text>
      )}
    </Pressable>
  );
}
