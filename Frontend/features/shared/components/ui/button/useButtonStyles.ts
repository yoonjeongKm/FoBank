import { ButtonProps } from './Button.types';

export function useButtonStyles(
  size: ButtonProps['size'] = 'md',
  variant: ButtonProps['variant'] = 'primary',
) {
  const sizeStyles = {
    sm: 'px-3 py-2 text-sm',
    md: 'px-4 py-3 text-base',
    lg: 'px-5 py-4 text-lg',
  }[size];

  const variantStyles = {
    primary: 'bg-primaryBlue1 text-white',
    secondary: 'bg-customGray2 text-black',
    danger: 'bg-errorColor text-white',
  }[variant];

  return { sizeStyles, variantStyles };
}
