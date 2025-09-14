import { View, Text, ScrollView, Linking } from 'react-native';
import { mockNoticeDetails } from '@/features/notice/api/noticeDetail.mock';
import AttachmentCard from '@/features/notice/components/ui/AttachmentCard';
import { NoticeDetailPageProps } from '@/features/notice/types/notice.props';
import { Tag } from '@/features/shared/components/ui/Tag/Tag';
import dayjs from 'dayjs';
import { Button } from '@/features/shared/components/ui/button/Button';
import { SafeAreaView } from 'react-native-safe-area-context';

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
    <SafeAreaView className="flex-1 bg-white" edges={['bottom']}>
      <ScrollView
        className="flex-1 p-4"
        contentContainerStyle={{
          flexGrow: 1,
          justifyContent: 'space-between', // 위/아래 찢기기
        }}
      >
        {/* 상단 */}
        <View className="gap-2">
          <View className="flex flex-row gap-2 self-start">
            <Tag text={noticeDetailValues.ctgNm} />
            <Tag text={noticeDetailValues.ctgNm} />
          </View>

          <Text className="body-sm-regular">
            Date {dayjs(noticeDetailValues.noticeCreatedAt).format('YYYY/MM/DD')}
          </Text>

          <Text className="title-xl-bold">{noticeDetailValues.title}</Text>
          <Text className="body-md-medium">{noticeDetailValues.contentText}</Text>
        </View>

        {/* 하단 (첨부파일, 버튼) */}
        <View className=" gap-5">
          <View className="mt-6 gap-2">
            {attachFileList.map((item) => (
              <AttachmentCard key={item.attchId} file={item} />
            ))}
          </View>
          <Button
            onPress={() => {
              if (noticeDetailValues?.srcUrl) {
                Linking.openURL(noticeDetailValues.srcUrl).catch((err) =>
                  console.error('링크 열기 실패:', err),
                );
              }
            }}
            children={<Text className="text-white body-md-bold">본문 보러가기</Text>}
            variant="primary"
            size="lg"
            className={'active:bg-primaryBlue2'}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
