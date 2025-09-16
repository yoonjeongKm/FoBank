import { useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Dimensions,
} from 'react-native';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import { useRouter } from 'expo-router';
import Svg, { Path } from 'react-native-svg';

// 초기 화면 크기 기준 (원본과 동일)
const { width: SW, height: SH } = Dimensions.get('window');
const EDGE = Math.min(SW * 0.68, 220); // 스캔 박스 한 변
const CROP_TOP = SH * 0.28; // 위쪽 배치
const CROP_LEFT = (SW - EDGE) / 2;

export default function QrPage() {
  const router = useRouter();
  const [permission, requestPermission] = useCameraPermissions();
  const [torch] = useState(false);
  const handlingRef = useRef(false);

  if (!permission) {
    return (
      <View className="flex-1 items-center justify-center bg-black">
        <ActivityIndicator />
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View className="flex-1 items-center justify-center bg-black">
        <Text className="mb-3 text-base text-white">카메라 권한이 필요합니다</Text>
        <TouchableOpacity
          className="rounded-xl bg-indigo-600 px-4 py-2"
          onPress={requestPermission}
        >
          <Text className="font-bold text-white">권한 허용</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const onScanned = (result: BarcodeScanningResult) => {
    if (handlingRef.current) return;
    handlingRef.current = true;
    setTimeout(() => {
      handlingRef.current = false;
      router.back();
    }, 300);
    router.push('/payment/CardSelectPage');
  };

  // 가운데만 구멍나는 오버레이
  const overlayPath = `
    M0 0 H${SW} V${SH} H0 V0 Z
    M${CROP_LEFT} ${CROP_TOP} H${CROP_LEFT + EDGE} V${CROP_TOP + EDGE} H${CROP_LEFT} Z
  `;

  return (
    <View className="flex-1 bg-black">
      {/* 카메라 */}
      <CameraView
        style={StyleSheet.absoluteFill} //CameraView만 StyleSheet 적용
        facing="back"
        enableTorch={torch}
        barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
        onBarcodeScanned={onScanned}
      />

      {/* 어두운 오버레이 (가운데 구멍) */}
      <Svg className="absolute inset-0" width={SW} height={SH} pointerEvents="none">
        <Path d={overlayPath} fill="rgba(0,0,0,0.45)" fillRule="evenodd" />
      </Svg>

      {/* 박스 + 코너 */}
      <View
        pointerEvents="none"
        className="absolute rounded-[14px] border border-white/20"
        style={{ top: CROP_TOP, left: CROP_LEFT, width: EDGE, height: EDGE }}
      >
        {/* 코너(테일윈드로 표현 어려운 부분은 style로 처리) */}
        <View
          style={{
            position: 'absolute',
            width: 26,
            height: 26,
            borderColor: '#fff',
            top: -2,
            left: -2,
            borderTopWidth: 4,
            borderLeftWidth: 4,
            borderTopLeftRadius: 10,
          }}
        />
        <View
          style={{
            position: 'absolute',
            width: 26,
            height: 26,
            borderColor: '#fff',
            top: -2,
            right: -2,
            borderTopWidth: 4,
            borderRightWidth: 4,
            borderTopRightRadius: 10,
          }}
        />
        <View
          style={{
            position: 'absolute',
            width: 26,
            height: 26,
            borderColor: '#fff',
            bottom: -2,
            left: -2,
            borderBottomWidth: 4,
            borderLeftWidth: 4,
            borderBottomLeftRadius: 10,
          }}
        />
        <View
          style={{
            position: 'absolute',
            width: 26,
            height: 26,
            borderColor: '#fff',
            bottom: -2,
            right: -2,
            borderBottomWidth: 4,
            borderRightWidth: 4,
            borderBottomRightRadius: 10,
          }}
        />
      </View>

      {/* 하단 X 닫기 (원본과 동일 위치: bottom: 200) */}
      <View className="absolute inset-x-0 items-center" style={{ bottom: 200 }}>
        <TouchableOpacity
          onPress={() => router.back()}
          hitSlop={20}
          className="h-12 w-12 items-center justify-center rounded-full border border-white/35 bg-black/55"
        >
          <Text className="-mt-0.5 text-2xl text-white">×</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
