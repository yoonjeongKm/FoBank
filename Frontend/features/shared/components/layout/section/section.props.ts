import type { ReactNode } from 'react';
import type React from 'react';

export type SectionProps = {
  title?: string;
  leftIcon?: string; // 이모지 전용
  rightIcon?: ReactNode;
  children: React.ReactNode;
  className?: string;
  titleStyleClassName?: string;
  titleTextClassName?: string;
  childrenClassName?: string;
};
