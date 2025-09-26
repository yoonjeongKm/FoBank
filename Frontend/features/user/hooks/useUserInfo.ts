import { useQuery } from '@tanstack/react-query';

import { useAuthStore } from '@/features/shared/store/authStore';
import { getMyInfo } from '@/features/user/api/auth.api';

/**
 * 사용자 정보 조회 훅
 * - 사용자 기본 정보 조회 시 사용
 * - 캐시 기능과 자동 refetch 설정 포함
 */
export function useUserInfoQuery() {
  const { accessToken } = useAuthStore();

  return useQuery({
    queryKey: ['userInfo', accessToken],
    queryFn: getMyInfo,
    enabled: !!accessToken, // 토큰이 있을 때만 실행
    staleTime: 5 * 60 * 1000, // 5분간 캐시 유지
    retry: 1, // 실패 시 1회 재시도
  });
}

/**
 * 사용자 정보를 AuthStore에서 바로 가져오는 훅
 * - 이미 캐시된 정보가 있으면 즉시 반환
 */
export function useUserInfoFromStore() {
  const { user } = useAuthStore();
  const { data: freshUserInfo, isLoading } = useUserInfoQuery();

  return {
    user: user || freshUserInfo,
    isLoading,
  };
}
