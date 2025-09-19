// features/transfer/components/AccountInputModal.tsx
import React, { useCallback, useMemo, useState } from "react";
import { View, Text, Pressable, Image, ImageSourcePropType } from "react-native";
import ModalBottom from "@/features/shared/components/layout/modal-bottom/ModalBottom";
import { Keypad } from "@/features/shared/components/layout/KeyPad";
import { Entypo } from "@expo/vector-icons";

export type AccountInputBank = {
  id: string;
  name: string;
  code: string;                              // 은행 코드까지 들고 가기
  logo?: string | ImageSourcePropType;
};

type AccountInputModalProps = {
  visible: boolean;
  onClose: () => void;
  bank: AccountInputBank;                     // 상단에 표시할 은행
  onConfirm: (payload: {                     // 확인 시 결과 전달
    bank: AccountInputBank;
    accountNo: string;
  }) => void;
  onChangeBank?: () => void;                  // 은행 변경(체인지) 눌렀을 때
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

  const imgSource =
    typeof bank.logo === "string" ? { uri: bank.logo } : (bank.logo as ImageSourcePropType | undefined);

  return (
    <ModalBottom isVisible={visible} onClose={onClose} title="" snapPoints={snapPoints} showBackdrop>
      <View className="flex-1 px-1">
        {/* 상단: 은행 표시/변경 */}
        <Pressable
          onPress={onChangeBank}
          className="flex-row items-center mb-4"
          accessibilityRole={onChangeBank ? "button" : undefined}
        >
          {imgSource ? (
            <Image source={imgSource} style={{ width: 24, height: 24 }} resizeMode="contain" />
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
            <Text className="title-md-bold text-grayText">입금할 계좌번호 입력</Text>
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

        {/* 확인 버튼 */}
        <Pressable
          onPress={handleConfirm}
          disabled={!hasInput}
          className={`mt-2 rounded-2xl py-4 items-center ${
            hasInput ? "bg-primaryBlue2 active:bg-primaryBlue2" : "bg-primaryBlue2"
          }`}
          accessibilityRole="button"
          accessibilityState={{ disabled: !hasInput }}
        >
          <Text className="body-md-bold text-white">Confirm</Text>
        </Pressable>
      </View>
    </ModalBottom>
  );
}
