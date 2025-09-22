import { Directory, File, Paths } from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { useState } from 'react';

import type { Attachment } from '@/features/notice/types/notice.model';

export function useDownloadFile() {
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const downloadFile = async (file: Attachment) => {
    try {
      setIsDownloading(true);
      setError(null);

      // 저장할 디렉토리 (캐시 디렉토리)
      const destination = new Directory(Paths.cache);

      // 새 API 호출 (url, destination)
      const downloadedFile = await File.downloadFileAsync(file.url, destination);

      console.log('File downloaded to:', downloadedFile.uri);

      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(downloadedFile.uri);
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

  return { downloadFile, isDownloading, error };
}
