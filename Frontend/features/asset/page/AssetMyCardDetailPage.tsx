import { Image, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import CardImage from '@/assets/png/mockCardImage.png';
import { cardTxntList } from '@/features/asset/api/cardBillList.mock';
import Section from '@/features/shared/components/layout/section/Section';

import { useCardMonthNavigation } from '../hooks/useCardMonthNavigation';
import dayjs from 'dayjs';
import 'dayjs/locale/ko';

interface MyCardDetailPageProps {
  id: string;
}

export default function MyCardDetailPage({ id }: MyCardDetailPageProps) {
  const { selectedMonth } = useCardMonthNavigation();
  const billList = cardTxntList;
  const groupedBills = groupByDate(billList);

  return (
    <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
      {/* 카드 정보 */}
      <Section childrenClassName={'flex flex-row justify-between px-4 pb-2'}>
        <View>
          <Text className="body-md-regular">KB국민 nori 체크카드</Text>
          <Text className="title-xl-bold">528,060원</Text>
          <Text className="body-sm-regular">{id}</Text>
        </View>
        <Image source={CardImage} style={{ width: 50, height: 80 }} />
      </Section>

      {/* 거래 내역 */}
      <ScrollView className="flex-1">
        <Section title="이번 달 내역" className="px-4">
          {groupedBills.map((group, groupIdx) => (
            <View key={group.date} className="flex-1 flex-row">
              {/* 날짜 띄워주는 뷰 */}
              <View className={'flex-1'}>
                <View className={'flex flex-row items-center'}>
                  <View className=" mr-2 items-center">
                    <View
                      className={`w-[1.4px] flex-1 ${groupIdx === 0 ? 'bg-white' : 'bg-gray-300'}`}
                    />
                    {/* 동그라미 */}
                    <View className="h-3 w-3 rounded-full border-2 border-gray-400 bg-white" />
                    {/* 아래쪽 선 */}
                    {groupIdx !== groupedBills.length - 1 && (
                      <View className="w-[1.4px] flex-1 bg-gray-300" />
                    )}
                  </View>
                  {/* 날짜 + 거래내역 */}
                  <Text className="title-md-bold text-gray-600">
                    {formatDateTime(group.date).day}
                  </Text>
                </View>

                {/* 거래내역 리스트 */}
                {group.list.map((bill, billIdx) => (
                  <View key={bill.cardTxntUniqueNo} className="mb-[3px] ml-[5.2px] flex-row">
                    {/* 세로줄 */}
                    <View className="items-center">
                      {/* 위쪽 연결선 */}
                      {billIdx !== 0 && <View className="w-[1.4px] flex-1 bg-gray-300" />}
                      {/* 아래쪽 연결선 */}
                      {billIdx !== group.list.length - 1 && (
                        <View className="w-[1.4px] flex-1 bg-gray-300" />
                      )}
                    </View>

                    {/* 거래내역 박스 */}
                    <View className="ml-2 flex-1 flex-row items-center justify-between px-2 py-2">
                      <View>
                        <Text className="body-sm-medium">{bill.mchtNm}</Text>
                        <Text className="text-customGray1 body-xs-regular">
                          {formatDateTime(bill.cardTxntCreatedAt).time}
                        </Text>
                      </View>
                      <Text className="body-sm-medium">
                        {Number(bill.cardTxntBalance).toLocaleString('ko-KR')}원
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>
          ))}
        </Section>
      </ScrollView>
    </SafeAreaView>
  );
}

/* 날짜별 그룹핑 함수 */
function groupByDate(
  billList: {
    mchtNm: string;
    cardTxntUniqueNo: string;
    cardTxntBalance: string;
    cardTxntCreatedAt: string;
    txntCtgNm: string;
  }[],
) {
  const grouped = billList.reduce(
    (acc, bill) => {
      const date = bill.cardTxntCreatedAt.split(' ')[0]; // "2025-09-01"
      if (!acc[date]) acc[date] = [];
      acc[date].push(bill);
      return acc;
    },
    {} as Record<string, typeof billList>,
  );

  // 날짜순 정렬 (최신순 ↓)
  return Object.entries(grouped)
    .sort(([a], [b]) => (dayjs(b).isAfter(dayjs(a)) ? 1 : -1))
    .map(([date, list]) => ({ date, list }));
}

/* 날짜 포맷팅 함수 */
function formatDateTime(date: string) {
  const time = dayjs(date).format('HH:mm');
  const day = dayjs(date).locale('en').format('D ddd'); // "2 Tue"

  return { time, day };
}
