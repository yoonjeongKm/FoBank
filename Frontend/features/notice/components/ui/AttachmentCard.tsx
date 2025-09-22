import { MaterialIcons } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';

import { useDownloadFile } from '@/features/notice/hooks/useDownloadFile';
import type { AttachmentCardProps } from '@/features/notice/types/notice.props';

export default function AttachmentCard({ file }: AttachmentCardProps) {
  const { downloadFile, isDownloading, error } = useDownloadFile();

  return (
    <Pressable
      onPress={() => downloadFile(file)}
      className="flex-row items-center justify-between rounded-md border border-gray-300 bg-white p-3 active:opacity-70"
    >
      <View className="flex-1 pr-2">
        <Text className="text-sm font-medium" numberOfLines={1} ellipsizeMode="tail">
          {file.fileNm}
        </Text>
        <Text className="text-xs text-gray-500">
          {file.fileExt?.toUpperCase() ?? 'N/A'} •
          {file.fileSizeBytes
            ? `${(file.fileSizeBytes / 1024).toFixed(1)} KB`
            : 'Unknown size'}{' '}
        </Text>
        {error && <Text className="text-xs text-errorColor">{error}</Text>}
      </View>
      {isDownloading ? (
        <ActivityIndicator size="small" color="gray" />
      ) : (
        <MaterialIcons name="file-download" size={24} color="black" />
      )}
    </Pressable>
  );
}
