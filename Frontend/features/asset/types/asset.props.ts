import type { ReactNode } from 'react';

export interface AssetItemProps {
  img: ReactNode;
  title: string;
  acctBalance: string;
  className?: string;
}
