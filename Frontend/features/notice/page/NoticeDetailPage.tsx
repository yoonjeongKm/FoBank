import { View, Text, ScrollView, Linking } from 'react-native';
import { mockNoticeDetails } from '@/features/notice/api/noticeDetail.mock';
import AttachmentCard from '@/features/notice/components/ui/AttachmentCard';
import { NoticeDetailPageProps } from '@/features/notice/types/notice.props';
import { Tag } from '@/features/shared/components/ui/Tag/Tag';
import dayjs from 'dayjs';
import BlurButton from '@/features/shared/components/ui/button/BlurButton';

export default function NoticeDetailPage({ id }: NoticeDetailPageProps) {
  const noticeDetailValues = mockNoticeDetails.find((notice) => notice.noticeId === id);

  if (!noticeDetailValues) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text>공지사항을 찾을 수 없습니다.</Text>
      </View>
    );
  }

  const attachFileList = noticeDetailValues.attchList;

  return (
    <View className="flex-1 bg-white">
      <ScrollView
        contentContainerStyle={{
          paddingBottom: 100, // BlurButton 영역만큼 여백
        }}
        className="flex-1 p-2"
      >
        <View className="gap-2">
          {/* 태그 */}
          <View className="flex flex-row gap-2 self-start">
            <Tag text={noticeDetailValues.ctgNm} />
            <Tag text={noticeDetailValues.ctgNm} />
          </View>

          {/* 날짜 */}
          <Text className="body-sm-regular">
            Date {dayjs(noticeDetailValues.noticeCreatedAt).format('YYYY/MM/DD')}
          </Text>

          {/* 제목, 본문 */}
          <Text className="title-xl-bold">{noticeDetailValues.title}</Text>
          <Text className="body-md-medium">{noticeDetailValues.contentText}</Text>

          {/* 첨부파일 */}
          <View className="mt-6 gap-2">
            {attachFileList?.map((item) => (
              <AttachmentCard key={item.attchId} file={item} />
            ))}
          </View>
        </View>
      </ScrollView>

      {/* 고정 하단 Blur 영역 */}
      <BlurButton
        onPress={() => {
          if (noticeDetailValues?.srcUrl) {
            Linking.openURL(noticeDetailValues.srcUrl).catch((err) =>
              console.error('링크 열기 실패:', err),
            );
          }
        }}
      >
        <Text className="text-white body-md-bold">본문 보러가기</Text>
      </BlurButton>
    </View>
  );
}
