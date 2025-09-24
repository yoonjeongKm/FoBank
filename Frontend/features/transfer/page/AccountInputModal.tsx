// // features/transfer/components/AccountInputModal.tsx
import React, { useCallback, useMemo, useState } from "react";
import { View, Text, Pressable, Image, ImageSourcePropType } from "react-native";
import ModalBottom from "@/features/shared/components/layout/modal-bottom/ModalBottom";
import { Keypad } from "@/features/shared/components/layout/KeyPad";
import { Entypo } from "@expo/vector-icons";
import BlurButton from "@/features/shared/components/ui/button/BlurButton";
import { SvgUri } from "react-native-svg";

export type AccountInputBank = {
  id: string;
  name: string;
  code: string; // 은행 코드까지 들고 가기
  logo?: string | ImageSourcePropType;
};

type AccountInputModalProps = {
  visible: boolean;
  onClose: () => void;
  bank: AccountInputBank; // 상단에 표시할 은행
  onConfirm: (payload: {
    bank: AccountInputBank;
    accountNo: string;
  }) => void; // 확인 시 결과 전달
  onChangeBank?: () => void; // 은행 변경(체인지) 눌렀을 때
  snapPoints?: string[];
  initialValue?: string;
};

const formatAccount = (raw: string) =>
  raw.replace(/\D/g, "").replace(/(\d{4})(?=\d)/g, "$1 ");

export default function AccountInputModal({
  visible,
  onClose,
  bank,
  onConfirm,
  onChangeBank,
  snapPoints = ["75%"],
  initialValue = "",
}: AccountInputModalProps) {
  const [raw, setRaw] = useState(initialValue.replace(/\D/g, ""));
  const MAX_LEN = 20;

  const hasInput = raw.length > 0;
  const display = useMemo(() => (hasInput ? formatAccount(raw) : ""), [raw, hasInput]);

  const onNumberPress = useCallback((digit: string) => {
    if (!/^\d$/.test(digit)) return;
    setRaw((prev) => {
      if (prev.length >= MAX_LEN) return prev;
      return (prev + digit).replace(/\D/g, "");
    });
  }, []);

  const onBackspace = useCallback(() => {
    setRaw((prev) => (prev.length <= 1 ? "" : prev.slice(0, -1)));
  }, []);

  const handleConfirm = useCallback(() => {
    if (!hasInput) return;
    onConfirm({ bank, accountNo: raw });
  }, [hasInput, onConfirm, bank, raw]);

  const logoUrl = typeof bank.logo === "string" ? bank.logo : undefined;
  const isSvg = !!logoUrl && /\.svg(\?.*)?$/i.test(logoUrl);    // ✅ svg 여부
  const imgSource =
    typeof bank.logo === "string" ? { uri: bank.logo } : (bank.logo as ImageSourcePropType | undefined);

  return (
    <ModalBottom isVisible={visible} onClose={onClose} title="" snapPoints={snapPoints} showBackdrop>
      {/* 버튼 오버레이 높이만큼 패딩을 주고, 오버레이 포지셔닝을 위해 relative */}
      <View className="relative flex px-1 pb-[140px]">
        {/* 상단: 은행 표시/변경 */}
        <Pressable
          onPress={onChangeBank}
          className="flex-row items-center mb-4"
          accessibilityRole={onChangeBank ? "button" : undefined}
        >
          {logoUrl ? (
            isSvg ? (
              <SvgUri uri={logoUrl} width={24} height={24} />   
            ) : (
              <Image source={imgSource!} style={{ width: 24, height: 24 }} resizeMode="contain" />
            )
          ) : (
            <View style={{ width: 24, height: 24 }} />
          )}
          <Text className="ml-3 body-md-bold">{bank.name}</Text>
          <Entypo name="chevron-down" size={18} color="#666" style={{ marginLeft: 6 }} />
        </Pressable>

        {/* 입력 디스플레이 */}
        <View className="rounded-2xl bg-grayBackground py-4 px-4 mb-6">
          {hasInput ? (
            <Text className="title-lg-bold">{display}</Text>
          ) : (
            <Text className="title-md-bold text-grayText">Enter recipient account number</Text>
          )}
        </View>

        {/* 숫자 키패드 */}
        <View className="pt-2">
          <Keypad
            onNumberPress={onNumberPress}
            onBackspace={onBackspace}
            showShuffle={false}
            autoShuffle={false}
            includeZeroInShuffle={false}
            disabled={false}
            className="px-6 pb-6"
          />
        </View>

        {/* 하단 고정 Blur 버튼 (오버레이) */}
        <BlurButton onPress={handleConfirm} disabled={!hasInput}>
          <Text className="body-md-bold text-white">Confirm</Text>
        </BlurButton>
      </View>
    </ModalBottom>
  );
}
