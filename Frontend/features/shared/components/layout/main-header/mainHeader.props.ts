import { ReactNode } from 'react';

export interface MainHeaderProps {
  mainTitle: ReactNode;
  onPress: () => void;
  className?: string;
}
