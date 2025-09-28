import dayjs from 'dayjs';
import { router } from 'expo-router';
import { TouchableOpacity, Text, View, Alert, Pressable } from 'react-native';

import type { NoticeItem as NoticeItemType } from '@/features/notice/types/notice.model';
import { Tag } from '@/features/shared/components/ui/Tag/Tag';

export default function NoticeItem({
  noticeId,
  title,
  noticeCreatedAt,
  ctgNm,
  smryTxt,
}: NoticeItemType) {
  const handlePress = () => {
    router.push(`/notice/${noticeId}`);
  };

  return (
    <Pressable onPress={handlePress}>
      <View
        className="mt-2 flex flex-col gap-2 rounded-2xl bg-white px-5 py-4"
        style={{
          shadowColor: '#000',
          shadowOpacity: 0.1, // 조금 더 진하게
          shadowRadius: 8, // 블러를 더 크게
          shadowOffset: { width: 0, height: 0 }, // 좌우, 위/아래 모두 균등하게
          elevation: 6, // Android에서도 퍼지게
        }}
      >
        {/* 태그 */}
        <View className={'self-start'}>
          <Tag text={ctgNm} />
        </View>

        {/* 제목 */}
        <Text className="text-black title-lg-bold" numberOfLines={1} ellipsizeMode="tail">
          {title}
        </Text>

        {/* 요약 (미리보기 느낌, 2줄 제한) */}
        <Text className="mt-1 text-gray-600 body-sm-regular" numberOfLines={2} ellipsizeMode="tail">
          {/* HtmlContent 대신 요약은 평문만 보여주기 */}
          {smryTxt.replace(/<[^>]+>/g, '')}
        </Text>

        {/* 날짜 */}
        <Text className="mt-2 self-end text-gray-400 body-xxs-medium">
          {dayjs(noticeCreatedAt).format('YYYY.MM.DD')}
        </Text>
      </View>
    </Pressable>
  );
}
