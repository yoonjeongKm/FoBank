import dayjs from 'dayjs';
import { router } from 'expo-router';
import { Pressable, Text, View } from 'react-native';

import type { NoticeItem } from '@/features/notice/types/notice.model';
import { Tag } from '@/features/shared/components/ui/Tag/Tag';

export default function NoticeItem({ noticeId, title, noticeCreatedAt, ctgNm }: NoticeItem) {
  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/notice/[id]',
          params: { id: String(noticeId) },
        })
      }
      className="border-2 border-backGroundColor2 bg-white p-4 shadow-sm active:opacity-80"
    >
      <View className="flex items-start justify-start gap-2">
        <Tag text={ctgNm}></Tag>
        <Text className="title-lg-bold">{title}</Text>
        <Text className="mt-1 text-black body-xxs-bold">
          {dayjs(noticeCreatedAt).format('YYYY/MM/DD')}
        </Text>
      </View>
    </Pressable>
  );
}
