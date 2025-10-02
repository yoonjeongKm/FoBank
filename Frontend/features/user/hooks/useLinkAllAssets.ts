import { useMutation, useQueryClient } from '@tanstack/react-query';
import { linkingAccount } from '@/features/asset/api/asset.api';
import { LinkCard } from '@/features/asset/api/card.api';
import { ASSET_QUERY_KEYS } from '@/features/asset/constants/assetQueryKeys';

export function useLinkAllAssets() {
  const queryClient = useQueryClient();

  return useMutation({
    // 두 API를 개별적으로 실행하여 하나가 실패해도 다른 하나는 처리되도록 함
    mutationFn: async () => {
      console.log('🔗 자산 연동 시작...');

      const results = {
        accountRes: null as any,
        cardRes: null as any,
        errors: [] as string[],
      };

      // 계좌 연동 시도
      try {
        console.log('📊 계좌 연동 시도 중...');
        results.accountRes = await linkingAccount();
        console.log('✅ 계좌 연동 성공:', results.accountRes);
      } catch (error: any) {
        const errorMsg = `계좌 연동 실패: ${error?.response?.data?.message || error?.message || error}`;
        console.error('❌ 계좌 연동 실패:', {
          error,
          response: error?.response?.data,
          status: error?.response?.status,
        });
        results.errors.push(errorMsg);
      }

      // 카드 연동 시도
      try {
        console.log('💳 카드 연동 시도 중...');
        results.cardRes = await LinkCard();
        console.log('✅ 카드 연동 성공:', results.cardRes);
      } catch (error: any) {
        const errorMsg = `카드 연동 실패: ${error?.response?.data?.message || error?.message || error}`;
        console.error('❌ 카드 연동 실패:', {
          error,
          response: error?.response?.data,
          status: error?.response?.status,
        });
        results.errors.push(errorMsg);
      }

      // 성공한 연동이 하나라도 있으면 성공으로 처리
      const hasAnySuccess = results.accountRes || results.cardRes;

      if (!hasAnySuccess) {
        throw new Error(`모든 자산 연동 실패: ${results.errors.join(', ')}`);
      }

      // 일부만 성공한 경우 경고 메시지와 함께 성공으로 처리
      if (results.errors.length > 0) {
        console.warn('⚠️ 일부 자산 연동 실패:', results.errors);
      }

      console.log('🎉 자산 연동 완료 (일부 성공 포함)');
      return {
        ...results,
        hasPartialSuccess: results.errors.length > 0,
        successMessage:
          results.errors.length > 0
            ? `일부 자산 연동이 완료되었습니다. 실패한 항목: ${results.errors.join(', ')}`
            : '모든 자산 연동이 완료되었습니다.',
      };
    },
    onSuccess: () => {
      console.log('🔄 캐시 무효화 시작...');
      // ✅ 연동 성공 시 캐시 무효화
      queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.ACCOUNT.LIST });
      queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.CARD.LIST });
      queryClient.invalidateQueries({ queryKey: ASSET_QUERY_KEYS.MY_ASSET_LIST });
      queryClient.invalidateQueries({ queryKey: ['available-accounts'] });
      queryClient.invalidateQueries({ queryKey: ['available-link-cards'] });
      console.log('✅ 캐시 무효화 완료');
    },
    onError: (error) => {
      console.error('🚨 자산 연동 전체 실패:', error);
    },
  });
}
