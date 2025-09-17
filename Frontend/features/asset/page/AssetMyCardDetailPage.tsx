import { Image, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CardImage from '@/assets/png/mockCardImage.png';
import Section from '@/features/shared/components/layout/section/Section';

import { useCardMonthNavigation } from '../hooks/useCardMonthNavigation';
import { cardTxntList } from '@/features/asset/api/cardBillList.mock';

interface MyCardDetailPageProps {
  id: string;
}

export default function MyCardDetailPage({ id }: MyCardDetailPageProps) {
  const { selectedMonth } = useCardMonthNavigation();
  const billList = cardTxntList;
  const groupedBills = groupByDate(billList);

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
      <Section childrenClassName={'flex flex-row justify-between px-4 pb-2'}>
        <View>
          <Text className="body-md-regular">KB국민 nori 체크카드</Text>
          <Text className="title-xl-bold">528,060 KRW</Text>
          <Text className="body-sm-regular">{id}</Text>
        </View>
        <Image source={CardImage} style={{ width: 50, height: 80 }} />
      </Section>

      <ScrollView className="flex-1">
        <Section title="이번 달 내역" className="px-4">
          {groupedBills.map((group) => (
            <View key={group.date} className="mb-4">
              {/* 날짜 */}
              <Text className="title-md-bold mb-2">{group.date}</Text>

              {/* 해당 날짜 거래 내역 */}
              {group.list.map((bill) => (
                <View
                  key={bill.cardTxntUniqueNo}
                  className="flex flex-row justify-between border-b border-gray-200 py-2"
                >
                  <Text className="body-md-regular">{bill.txntCtgNm}</Text>
                  <Text className="body-md-regular">{bill.cardTxntBalance}원</Text>
                </View>
              ))}
            </View>
          ))}
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

function groupByDate(
  billList: {
    cardTxntUniqueNo: string;
    cardTxntBalance: string;
    cardTxntCreatedAt: string;
    txntCtgNm: string;
  }[],
) {
  const grouped = billList.reduce(
    (acc, bill) => {
      const date = bill.cardTxntCreatedAt.split(' ')[0]; // "2025-09-01"
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(bill);
      return acc;
    },
    {} as Record<string, typeof billList>,
  );

  return Object.entries(grouped).map(([date, list]) => ({ date, list }));
}
