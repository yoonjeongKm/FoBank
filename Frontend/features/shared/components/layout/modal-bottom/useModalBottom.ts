import { useRef, useMemo, useEffect } from 'react';
import { BottomSheetMethods } from '@gorhom/bottom-sheet/src/types';

interface UseModalBottomProps {
  isVisible: boolean;
  onClose: () => void;
  snapPoints: (string | number)[];
  showBackdrop?: boolean;
}

export function useModalBottom({ isVisible, snapPoints }: UseModalBottomProps) {
  const bottomSheetRef = useRef<BottomSheetMethods>(null);

  const memoizedSnapPoints = useMemo(() => snapPoints, [snapPoints]);

  useEffect(() => {
    if (isVisible) {
      bottomSheetRef.current?.snapToIndex(memoizedSnapPoints.length - 1);
    } else {
      bottomSheetRef.current?.close();
    }
  }, [isVisible, memoizedSnapPoints.length]);

  return { bottomSheetRef, memoizedSnapPoints };
}
