import { AccountPrdItemProps } from '@/features/recommend/types/account/accountPrd.props';
import { Pressable, View, Image, Text } from 'react-native';
import { router } from 'expo-router';

export default function PrdAccountItem({
  acctPrdId, // id, UniqueNo 어떤게 맞는지
  acctPrdNm,
  basisInterRate,
  maxInterRate,
  bank,
  className,
}: AccountPrdItemProps) {
  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/recommend/my-account/[id]',
          params: { id: String(acctPrdId) },
        })
      }
      className={className}
    >
      <View className="flex flex-row items-center pr-2">
        <View className="flex-1 flex-row items-center gap-4">
          <View>{bank.bankLogoUrl && <Image source={bank.bankLogoUrl} />}</View>
          <View className="flex items-start gap-1">
            <Text className={'title-lg-bold'}>{bank.bankNmEn}</Text>
            <Text className={'text-customGray1 body-sm-medium'}>{acctPrdNm}</Text>
          </View>
        </View>
        <View className="flex items-end gap-1">
          <Text className={'text-primaryBlue1 body-md-bold'}>최고 {maxInterRate}%</Text>
          <Text className={'text-customGray1 body-xxs-bold'}>기본 {basisInterRate}%</Text>
        </View>
      </View>
    </Pressable>
  );
}
