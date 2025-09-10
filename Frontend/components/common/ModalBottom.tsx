// React Native 하단 모달 컴포넌트
// @gorhom/bottom-sheet를 사용하여 재사용 가능한 모달 구현

import React, { useRef, useMemo, useCallback, useState } from 'react';
import { View, Text, TouchableOpacity, Image } from 'react-native';
import BottomSheet, {
  BottomSheetView,
  BottomSheetBackdrop,
  BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ModalBottomProps } from '@/type/tabs-interface';
import { colors } from '@/constants/colors';
import { AntDesign, Entypo, FontAwesome } from '@expo/vector-icons';

/**
 * ModalBottom 컴포넌트
 *
 * 하단에서 올라오는 모달 창을 구현하는 재사용 가능한 컴포넌트
 * - 상단: 핸들바, 이미지/아이콘, 제목
 * - 중간: children으로 받은 컨텐츠
 * - 하단: 커스터마이징 가능한 버튼
 */
function ModalBottom({
  isVisible, // 모달 표시 여부 (true/false)
  onClose, // 모달 닫기 함수
  title, // 모달 제목
  children, // 중간에 배치할 컨텐츠
  buttonText = '확인', // 하단 버튼 텍스트 (기본값: '확인')
  onButtonPress, // 버튼 클릭 이벤트 (선택사항)
  snapPoints = ['50%', '90%'], // 모달이 멈출 수 있는 높이들 (기본값: 50%, 90%)
  showBackdrop = true, // 배경 오버레이 표시 여부 (기본값: true)
}: ModalBottomProps) {
  // BottomSheet 참조 - 모달을 프로그래밍적으로 제어하기 위해 사용
  const bottomSheetRef = useRef<BottomSheet>(null);

  // snapPoints를 메모이제이션 - 불필요한 리렌더링 방지
  const memoizedSnapPoints = useMemo(() => snapPoints, [snapPoints]);
  const [checked, setChecked] = useState(false);

  // 모달 열기/닫기 처리
  // isVisible prop이 변경될 때마다 모달 상태를 동기화
  React.useEffect(() => {
    if (isVisible) {
      // 모달을 열 때: expand() 호출하여 첫 번째 스냅 포인트로 이동
      bottomSheetRef.current?.expand();
    } else {
      // 모달을 닫을 때: close() 호출하여 완전히 숨김
      bottomSheetRef.current?.close();
    }
  }, [isVisible]);

  // 백드롭(배경 오버레이) 렌더링 함수
  // useCallback으로 메모이제이션하여 성능 최적화
  const renderBackdrop = useCallback(
    (props: BottomSheetBackdropProps) => (
      <BottomSheetBackdrop
        {...props}
        disappearsOnIndex={-1} // -1 인덱스(닫힌 상태)에서 사라짐
        appearsOnIndex={0} // 0 인덱스(첫 번째 스냅 포인트)에서 나타남
        opacity={0.5} // 반투명도 50%
        onPress={onClose} // 백드롭 클릭 시 모달 닫기
      />
    ),
    [onClose], // onClose 함수가 변경될 때만 재생성
  );

  // 하단 버튼 클릭 처리 함수
  const handleButtonPress = () => {
    if (onButtonPress) {
      // 커스텀 버튼 이벤트가 있으면 실행
      onButtonPress();
    } else {
      // 커스텀 이벤트가 없으면 기본적으로 모달 닫기
      onClose();
    }
  };

  return (
    // 제스처 핸들링을 위한 최상위 컨테이너
    // @gorhom/bottom-sheet가 드래그, 스와이프 등의 제스처를 처리하기 위해 필수
    <GestureHandlerRootView style={{ flex: 1 }}>
      <BottomSheet
        ref={bottomSheetRef} // BottomSheet 참조 연결
        index={-1} // 초기 상태: 닫힌 상태 (-1)
        snapPoints={memoizedSnapPoints} // 모달이 멈출 수 있는 높이들
        enablePanDownToClose={true} // 아래로 드래그해서 닫기 허용
        backdropComponent={showBackdrop ? renderBackdrop : undefined} // 백드롭 컴포넌트
        onClose={onClose} // 모달이 닫힐 때 호출되는 함수
        handleIndicatorStyle={{
          // 상단 핸들바 스타일
          width: 40, // 너비 40px
          height: 4, // 높이 4px
        }}
      >
        {/* 모달 내부 컨텐츠 영역 */}
        <BottomSheetView className="flex-1 bg-white">
          {/* 상단 헤더 영역 */}
          <View className="flex flex-row items-center border-b border-gray-100 px-6">

            {/* 체크 라디오 */}
            <View className="flex-1 flex-row gap-4 items-center">
              <TouchableOpacity onPress={() => setChecked(!checked)}>
                <FontAwesome
                  name={'check-circle'}
                  size={30}
                  color={checked ? colors.primaryBlue1 : colors.customGray1} // 색상 변경
                />
              </TouchableOpacity>

              {/* 제목 텍스트 */}
              <Text className="text-center title-lg-bold font-bold text-gray-900">{title}</Text>
            </View>
            {/* X 버튼 */}
            <TouchableOpacity onPress={handleButtonPress}>
              <Entypo
                name={'cross'}
                size={25}
                color={  colors.black }
              />
            </TouchableOpacity>
          </View>

          {/* 중간 컨텐츠 영역 - children으로 받은 컴포넌트들이 여기에 배치됨 */}
          <View className="flex-1 px-6 py-4">{children}</View>

          {/* 버튼 임시 생성 */}
          <View className="border-t border-gray-100 px-6 pb-6 pt-4">
            <TouchableOpacity className="rounded-lg bg-blue-500 py-4" onPress={handleButtonPress}>
              <Text className="text-center text-lg font-semibold text-white">{buttonText}</Text>
            </TouchableOpacity>
          </View>
        </BottomSheetView>
      </BottomSheet>
    </GestureHandlerRootView>
  );
}

export default ModalBottom;
