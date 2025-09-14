import { useState } from 'react';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { NoticeAttachment } from '@/features/notice/types/notice.model';

export function useDownloadFile() {
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const downloadFile = async (file: NoticeAttachment) => {
    try {
      setIsDownloading(true);
      setError(null);

      const fileUri = `${FileSystem.cacheDirectory}${file.fileNm}${file.fileExt}`;

      // 1. 다운로드
      const { uri } = await FileSystem.downloadAsync(file.url, fileUri);

      console.log('File downloaded to:', uri);

      // 2. 공유/열기
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(uri);
      } else {
        alert('이 기기는 파일 공유를 지원하지 않습니다.');
      }
    } catch (err) {
      console.error('Download failed:', err);
      setError('파일 다운로드에 실패했습니다.');
    } finally {
      setIsDownloading(false);
    }
  };

  return {
    downloadFile,
    isDownloading,
    error,
  };
}
