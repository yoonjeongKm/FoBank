import { View, Text, Linking } from 'react-native';
import { mockNoticeDetails } from '@/features/notice/api/noticeDetail.mock';
import AttachmentCard from '@/features/notice/components/ui/AttachmentCard';
import type { NoticeDetailPageProps } from '@/features/notice/types/notice.props';
import { Tag } from '@/features/shared/components/ui/Tag/Tag';
import dayjs from 'dayjs';
import DetailLayout from '@/features/shared/components/layout/DetailLayout';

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
    <DetailLayout
      buttonText="본문 보러가기"
      onPress={() => {
        if (noticeDetailValues?.srcUrl) {
          Linking.openURL(noticeDetailValues.srcUrl).catch((err) =>
            console.error('링크 열기 실패:', err),
          );
        }
      }}
      paddingBottom={100}
    >
      <View className="gap-2 p-4">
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
    </DetailLayout>
  );
}
