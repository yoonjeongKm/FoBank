// import React, { useState } from "react";
// import { View, Text } from "react-native";
// import { SafeAreaView } from "react-native-safe-area-context";
// import { router } from "expo-router";

// import { PinDisplay } from "@/features/shared/components/layout/PinDisplay";
// // import { Keypad } from "@/features/shared/components/layout/KeyPad";



// export default function VerificationScreen() {
//   const [pin, setPin] = useState("");
//   const LENGTH = 6;

//   const onNumberPress = (d: string) => {
//     if (pin.length >= LENGTH) return;
//     const next = pin + d;
//     setPin(next);
//     if (next.length === LENGTH) {
//       // TODO: 완료 처리 (검증 API, 다음 화면 이동 등)
//       // router.push("..."); 
//     }
//   };

//   const onBackspace = () => setPin((p) => p.slice(0, -1));
//   const onLongBackspace = () => setPin("");

//   return (
//     <SafeAreaView className="flex-1 bg-[#F5F7FB]">
//       <View className="flex-1 items-center justify-center -translate-y-40">
//         <PinDisplay title="결제인증번호 6자리 확인" value={pin} />
//       </View>

   
//     </SafeAreaView>
//   );
// }
import React, { useState, useCallback } from "react";
import { View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { PinDisplay } from "@/features/shared/components/layout/PinDisplay";
import { Keypad } from "../../features/shared/components/layout/KeyPad"; // ← 파일명/대소문자 확인!
import { router } from "expo-router";

export default function VerificationScreen() {
  const [pin, setPin] = useState("");
  const PIN ="111111";
  const LENGTH = 6;

  const onNumberPress = useCallback((d: string) => {
    setPin((prev) => {
      if (prev.length >= LENGTH) return prev;
      const next = prev + d;
     
       if (next.length === LENGTH) {
        if (next === PIN) {
          // 성공 → QR 페이지로 이동
          router.push("/tabs-bottom/qr/QrPage");
        } else {
          // 실패 → 즉시 초기화
          return "";
        }
      }

      return next;
    });
  }, []);

  const onBackspace = useCallback(() => {
    setPin((p) => p.slice(0, -1));
  }, []);

  const onLongBackspace = useCallback(() => {
    setPin("");
  }, []);

  return (
    <SafeAreaView className="flex-1 bg-[#F5F7FB]">
      {/* 상단 문구 + 점 표시 */}
      <View className="flex-1 items-center justify-center -translate-y-30">
        <PinDisplay title="Enter the Password" value={pin} />
      </View>

      {/* 하단 키패드 (반응형) */}
      <Keypad
        onNumberPress={onNumberPress}
        onBackspace={onBackspace}
        onLongBackspace={onLongBackspace}
        disabled={pin.length >= LENGTH} // 6자리 찼으면 입력 잠금
        className="shadow-[0px_-4px_16px_rgba(0,0,0,0.06)]"
      />
    </SafeAreaView>
  );
}