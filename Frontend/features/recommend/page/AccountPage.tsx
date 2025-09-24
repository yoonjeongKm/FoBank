import React from 'react';
import { Pressable, View } from 'react-native';
import IsError from '@/features/shared/components/ui/IsError';
import IsLoading from '@/features/shared/components/ui/IsLoading';
import { useAccountPrdList } from '@/features/recommend/hooks/usePrdAccountQuery';
import type { GetAccountPrdListRequest } from '@/features/recommend/types/account/accountPrd.request.dto';
import { router } from 'expo-router';
import MyAssetItem from '@/features/asset/components/ui/MyAssetItem';
import BankLogo from '@/features/asset/components/ui/BankLogo';
import type { AcctProduct } from '@/features/recommend/types/account/accountPrd.model';

export default function AccountPrdListPage() {
  const params: GetAccountPrdListRequest = {
    rate: '0,4',
  };

  // 커스텀 훅 사용
  const { data, isLoading, isError } = useAccountPrdList(params);
  const prdList = data?.acctPrdList;
  if (isLoading) {
    return (
      <View className={'flex-1 items-center justify-center bg-white'}>
        <IsLoading />
      </View>
    );
  }

  if (isError) {
    return <IsError />;
  }

  return (
    <View className="flex gap-2 py-3">
      {prdList?.map((account: AcctProduct) => (
        <Pressable
          key={account.acctPrdId}
          onPress={() =>
            router.push({
              pathname: '/recommend/account/[id]',
              params: { id: account.acctPrdId },
            })
          }
        >
          <MyAssetItem
            image={<BankLogo url={account.bank?.bankLogoUrl ?? null} size={40} />}
            title={account.acctPrdNm}
            amount={`${account.basisInterRate}%`}
          />
        </Pressable>
      ))}
    </View>
  );
}
