import { Image, View } from 'react-native';
import FoFoImage from '@/assets/png/FoFo.png';

export default function FoFoPng() {
  return (
    <View className="h-full w-full items-center justify-center">
      <Image source={FoFoImage} className={'h-24 w-24'} resizeMode="contain" />
    </View>
  );
}
