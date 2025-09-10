import type React from 'react';

interface RecommendTabs {
  key: string;
  name: string;
  component: React.ComponentType;
}

// 하단 모달 컴포넌트 props 타입
interface ModalBottomProps {
  isVisible: boolean;
  onClose: () => void;
  title: string;
  image?: string; // 이미지 URL 또는 경로
  icon?: React.ReactNode; // 아이콘 컴포넌트
  children: React.ReactNode; // 하단에 배치할 컴포넌트들
  buttonText?: string;
  onButtonPress?: () => void;
  snapPoints?: string[];
  showBackdrop?: boolean;
}

export { ModalBottomProps, RecommendTabs };
