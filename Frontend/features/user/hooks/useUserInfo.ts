import React from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useAuthStore } from '@/features/shared/store/authStore';
import { getMyInfo } from '@/features/user/api/auth.api';
import type { UserInfoResponseDTO } from '@/features/user/types/userInfo.response.dto';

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
 * 사용자 정보 수동 업데이트 훅
 * - 현재 캐시된 사용자 정보를 강제로 다시 조회시 사용
 */
export function useRefreshUserInfo() {
    const queryClient = useQueryClient();

    return () => {
        queryClient.invalidateQueries({ queryKey: ['userInfo'] });
    };
}

/**
 * 사용자 정보를 AuthStore에 동기화하는 훅
 * - API에서 가져온 사용자 정보를 상태에 저장
 */
export function useSyncUserInfo() {
    const updateUserInfo = useAuthStore((state) =>
        state.setUserInfo ||
        ((userInfo: UserInfoResponseDTO) => {
            // AuthStore에 setUserInfo가 없으면 placeholder
            console.warn('setUserInfo method is not implemented in AuthStore');
        })
    );

    const { data: userInfo, isLoading, error } = useUserInfoQuery();

    // 데이터가 있으면 상태 동기화
    React.useEffect(() => {
        if (userInfo) {
            updateUserInfo(userInfo);
        }
    }, [userInfo, updateUserInfo]);

    return {
        userInfo,
        isLoading,
        error,
    };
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
