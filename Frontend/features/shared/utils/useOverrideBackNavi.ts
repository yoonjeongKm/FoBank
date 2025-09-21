import type { Href } from 'expo-router';
import { router, useNavigation } from 'expo-router';
import { useEffect, useRef } from 'react';

/**
 * useOverrideBackNavigation
 * ----------------------------
 * 특정 스크린에서 뒤로가기 시 강제로 다른 경로로 이동시키는 훅
 *
 * @param targetPath 뒤로가기 시 이동할 경로 (예: "/(tabs)/asset/AssetPage")
 */
export function useOverrideBackNavigation(targetPath: Href) {
  const navigation = useNavigation();
  const handledRef = useRef(false);

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (handledRef.current) return;

      e.preventDefault();
      handledRef.current = true;
      router.replace(targetPath);
    });

    return unsubscribe;
  }, [navigation, targetPath]);
}
