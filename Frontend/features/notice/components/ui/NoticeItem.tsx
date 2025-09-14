import { Pressable, View, Text } from 'react-native';
import { NoticeCardProps } from '@/features/notice/types/notice.props';
import { router } from 'expo-router';
import { Tag } from '@/features/shared/components/ui/Tag/Tag';
import dayjs from 'dayjs';

export default function NoticeItem({ id, title, smrText, category, createdAt }: NoticeCardProps) {
  return (
    <Pressable
      onPress={() =>
        router.push({
          pathname: '/notice/[id]',
          params: { id: String(id) },
        })
      }
      className="border-2 border-backGroundColor2 bg-white p-4 shadow-sm active:opacity-80"
    >
      <View className="flex items-start justify-start gap-2">
        <Tag text={category}></Tag>
        <Text className="title-lg-bold">{title}</Text>
        <Text className="title-sm-bold text-customGray1">{smrText}</Text>
        <Text className="mt-1 text-black body-xxs-bold">
          {dayjs(createdAt).format('YYYY/MM/DD')}
        </Text>
      </View>
    </Pressable>
  );
}
