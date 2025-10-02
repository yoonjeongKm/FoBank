import type { Href } from 'expo-router';
import { router, useNavigation } from 'expo-router';
import { useEffect } from 'react';

/**
 * useOverrideBackNavigation
 * ----------------------------
 * 특정 스크린에서 뒤로가기 동작을 조건부로 오버라이드할 수 있는 훅
 *
 * @param targetPath - 뒤로가기 시 이동할 경로
 * @param condition - true일 때만 오버라이드 적용
 */
export function useOverrideBackNavigation(targetPath: Href, condition: boolean = true) {
  const navigation = useNavigation();

  useEffect(() => {
    const unsubscribe = navigation.addListener('beforeRemove', (e) => {
      if (!condition) {
        return;
      }

      // ✅ 조건이 true → 오버라이드 동작
      e.preventDefault();
      router.replace(targetPath);
    });

    return unsubscribe;
  }, [navigation, targetPath, condition]);
}
