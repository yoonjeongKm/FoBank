import { useState } from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import FoFoSvg from '@/features/shared/components/ui/FoFo/FoFo';
import LoadingPage from '@/features/shared/page/loading/LoadingPage';
import { Button } from '@/features/shared/components/ui/button/Button';

export default function AssetLinkPage() {
    const [isLoading, setIsLoading] = useState(false);

    const handleAssetLink = () => {
        setIsLoading(true);
        // 임시로 2초 후 홈으로 이동
        setTimeout(() => {
            setIsLoading(false);
            router.replace('/');
        }, 2000);
    };

    if (isLoading) {
        return (
            <LoadingPage
                content={'자산을 연결하고 있어요'}
                components={<FoFoSvg />}
            />
        );
    }

    return (
        <SafeAreaView className="flex-1 bg-white">
            <LoadingPage
                content={'자산을\n한번에 찾아볼게요'}
                components={
                    <View className="flex-1 w-full items-center justify-center px-6 space-y-8">
                        <FoFoSvg />
                        <View className="w-full">
                            <Button
                                variant="primary"
                                size="md"
                                fullWidth
                                onPress={handleAssetLink}
                            >
                                <Text className="text-white body-md-medium">자산 연결하기</Text>
                            </Button>
                        </View>
                    </View>
                }
            />
        </SafeAreaView>
    );
}
