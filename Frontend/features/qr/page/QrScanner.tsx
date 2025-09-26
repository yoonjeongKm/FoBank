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
import Svg, { Line, Path } from 'react-native-svg';
import { colors } from '@/constants/colors';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// 초기 화면 크기 기준 (원본과 동일)
const { width: SW, height: SH } = Dimensions.get('window');
const EDGE = Math.min(SW * 0.82, SH * 0.46, 300); // 한 변(기존보다 큼)
const CROP_TOP = Math.max(SH * 0.22, 80); // 살짝 더 위로(여백 확보)
const CROP_LEFT = (SW - EDGE) / 2;

export default function QrPage() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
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
        <Text className="mb-3 text-base text-white">Camera permission is required</Text>
        <TouchableOpacity
          className="rounded-xl bg-indigo-600 px-4 py-2"
          onPress={requestPermission}
        >
          <Text className="font-bold text-white">Allow permission</Text>
        </TouchableOpacity>
      </View>
    );
  }
  const getCodeFromResult = (res: BarcodeScanningResult): string => {
    const anyRes = res as any;
    if (typeof anyRes.data === 'string') return anyRes.data;
    if (Array.isArray(anyRes.data)) {
      return anyRes.data[0]?.rawValue || anyRes.data[0]?.displayValue || '';
    }
    return anyRes.rawValue || anyRes.displayValue || '';
  };

  // 문자열이 JSON이면 파싱, 아니면 URL/쿼리에서 키값을 추출
  const parsePayload = (raw: string) => {
    let s = (raw || '').trim();
    if (!s) return null;

    // 퍼센트 인코딩 된 JSON (%7B...%7D)도 지원
    if (s.startsWith('%7B') || s.startsWith('%7b')) s = decodeURIComponent(s);

    // 1) JSON 시도
    try {
      const obj = JSON.parse(s);
      return {
        mchtUniqueNo: obj.mchtUniqueNo,
        mchtNm: obj.mchtNm,
        cardTxntBalance: obj.cardTxntBalance,
      };
    } catch {}

    // 2) URL/쿼리 스트링 시도 (예: https://x?mchtUniqueNo=A&mchtNm=B&cardTxntBalance=7000)
    const qs = s.includes('?') ? s.split('?')[1] : s;
    if (qs.includes('=')) {
      const params = Object.fromEntries(
        qs.split('&').map((p) => {
          const [k, v = ''] = p.split('=');
          return [decodeURIComponent(k), decodeURIComponent(v)];
        }),
      );
      return {
        mchtUniqueNo: params.mchtUniqueNo,
        mchtNm: params.mchtNm,
        cardTxntBalance: params.cardTxntBalance,
      };
    }

    return null;
  };

  const onScanned = (res: BarcodeScanningResult) => {
    if (handlingRef.current) return;
    handlingRef.current = true;

    const code = getCodeFromResult(res);
    const payload = parsePayload(code);

    // 필수 키 검증
    if (!payload?.mchtUniqueNo || !payload?.mchtNm || payload.cardTxntBalance == null) {
      handlingRef.current = false;
      // 필요하면 안내:
      // Alert.alert("스캔 실패", "유효한 QR이 아닙니다.");
      return;
    }

    // 스캐너로 돌아오지 않게 replace 사용 (push 써도 OK)
    router.replace({
      pathname: '/payment/CardSelectPage',
      params: {
        mchtUniqueNo: String(payload.mchtUniqueNo),
        mchtNm: String(payload.mchtNm),
        cardTxntBalance: String(payload.cardTxntBalance),
      },
    });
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
        className="absolute rounded-[14px]"
        style={{ top: CROP_TOP, left: CROP_LEFT, width: EDGE, height: EDGE, overflow: 'visible' }}
      >
        {/* 코너(테일윈드로 표현 어려운 부분은 style로 처리) */}
        <View
          style={{
            position: 'absolute',
            width: 26,
            height: 26,
            borderColor: colors.primaryBlue1,
            top: -4,
            left: -4,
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
            borderColor: colors.primaryBlue1,
            top: -4,
            right: -4,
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
            borderColor: colors.primaryBlue1,
            bottom: -4,
            left: -4,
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
            borderColor: colors.primaryBlue1,
            bottom: -4,
            right: -4,
            borderBottomWidth: 4,
            borderRightWidth: 4,
            borderBottomRightRadius: 10,
          }}
        />
      </View>
      <Svg
        pointerEvents="none"
        width={EDGE}
        height={EDGE}
        style={{ position: 'absolute', top: CROP_TOP, left: CROP_LEFT, zIndex: 50 }}
      >
        <Line
          x1={EDGE / 2}
          y1={EDGE / 2 - Math.min(EDGE * 0.18, 28)}
          x2={EDGE / 2}
          y2={EDGE / 2 + Math.min(EDGE * 0.18, 28)}
          stroke={colors.primaryBlue1}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeOpacity={0.95}
        />
        <Line
          x1={EDGE / 2 - Math.min(EDGE * 0.18, 28)}
          y1={EDGE / 2}
          x2={EDGE / 2 + Math.min(EDGE * 0.18, 28)}
          y2={EDGE / 2}
          stroke={colors.primaryBlue1}
          strokeWidth={2.5}
          strokeLinecap="round"
          strokeOpacity={0.95}
        />
      </Svg>

      {/* 하단 X 닫기 (원본과 동일 위치: bottom: 200) */}
      <View
        className="absolute inset-x-0 items-center"
        style={{ bottom: Math.max(insets.bottom + 24, 48) }}
      >
        <TouchableOpacity
          onPress={() => router.back()}
          hitSlop={20}
          className="h-16 w-16 items-center justify-center rounded-full border border-primaryBlue1 "
        >
          <Text className="-mt-0.5 text-2xl text-primaryBlue1">×</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}
