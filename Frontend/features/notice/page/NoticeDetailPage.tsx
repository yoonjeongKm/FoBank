import dayjs from 'dayjs';
import {
  ActivityIndicator,
  Dimensions,
  Image,
  Linking,
  ScrollView,
  Text,
  View,
} from 'react-native';
import RenderHTML from 'react-native-render-html';
import { SafeAreaView } from 'react-native-safe-area-context';

import FoFoImage from '@/assets/png/FoFoOTL.png';
import AttachmentCard from '@/features/notice/components/ui/AttachmentCard';
import { useGetNoticeDetail } from '@/features/notice/hooks/useNoticeQuery';
import type { NoticeDetailPageProps } from '@/features/notice/types/notice.props';
import DetailLayout from '@/features/shared/components/layout/DetailLayout';
import { Tag } from '@/features/shared/components/ui/Tag/Tag';

export default function NoticeDetailPage({ id }: NoticeDetailPageProps) {
  const { data, isLoading, isError } = useGetNoticeDetail({ noticeId: id });
  const attachFileList = data?.attchList;
  const { width } = Dimensions.get('window');

  if (isLoading) {
    return (
      <DetailLayout buttonText="본문 보러가기" onPress={() => {}}>
        <View className="flex-1 items-center justify-center py-10">
          <ActivityIndicator size="large" color="#007AFF" />
          <Text className="mt-3 text-customGray1">Loading notice...</Text>
        </View>
      </DetailLayout>
    );
  }

  if (isError || !data) {
    return (
      <DetailLayout buttonText="본문 보러가기" onPress={() => {}}>
        <SafeAreaView className="flex-1 items-center justify-center py-10">
          <Image source={FoFoImage} style={{ width: 150, height: 150, resizeMode: 'contain' }} />
          <Text className="title-md-medium mt-4 text-customGray1">Failed to load notice</Text>
        </SafeAreaView>
      </DetailLayout>
    );
  }

  return (
    <DetailLayout
      buttonText="본문 보러가기"
      onPress={() => {
        if (data?.srcUrl) {
          Linking.openURL(data.srcUrl).catch((err) => console.error('링크 열기 실패:', err));
        }
      }}
      paddingBottom={100}
    >
      <ScrollView contentContainerStyle={{ padding: 16 }}>
        {/* 태그 */}
        <View className="mb-2 flex flex-row gap-2 self-start">
          <Tag text={data.ctgNm} />
        </View>

        {/* 날짜 */}
        <Text className="mb-2 body-sm-regular">
          Date {dayjs(data.noticeCreatedAt).format('YYYY/MM/DD')}
        </Text>

        {/* 제목 */}
        <Text className="mb-4 title-xl-bold">{data.title}</Text>

        {/* 본문 HTML */}
        {data?.contentMd && (
          <RenderHTML
            contentWidth={width}
            source={{ html: data.contentMd }}
            ignoredDomTags={['br']}
            baseStyle={{
              fontSize: 15,
              lineHeight: 22,
              color: '#333',
              textAlign: 'left',
            }}
            tagsStyles={{
              p: { marginVertical: 10, textAlign: 'left' },
              span: { textAlign: 'left' },
              a: { color: '#007AFF', textDecorationLine: 'underline' },
            }}
            renderersProps={{
              a: {
                onPress: (_, href) => {
                  Linking.openURL(href).catch((err) => console.error('링크 열기 실패:', err));
                },
              },
            }}
          />
        )}

        {/* 첨부파일 */}
        <View className="mt-6 gap-2">
          {attachFileList?.map((item) => (
            <AttachmentCard key={item.attchId} file={item} />
          ))}
        </View>
      </ScrollView>
    </DetailLayout>
  );
}
