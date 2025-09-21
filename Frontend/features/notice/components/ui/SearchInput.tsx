import { MaterialIcons } from '@expo/vector-icons';
import React, { forwardRef } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { Pressable, TextInput, View } from 'react-native';

import { colors } from '@/constants/colors';
import type { SearchInputProps } from '@/features/notice/types/notice.props';

/**
 * SearchInput
 *
 * 공지사항 검색 전용 Input 컴포넌트
 * - react-hook-form Controller 연동
 * - 입력값이 있을 경우 clear(삭제) 버튼 제공
 * - 검색 버튼(돋보기 아이콘) 클릭 시 onSubmitEditing 호출
 *
 * @prop {() => void} onSubmitEditing - 검색 제출 핸들러
 */
const SearchInput = forwardRef<TextInput, SearchInputProps>(({ onSubmitEditing, onClear }, ref) => {
  const { control } = useFormContext();

  return (
    <Controller
      name="keyword"
      control={control}
      render={({ field: { onChange, value } }) => (
        <View className="h-11 flex-row items-center justify-between rounded-xl border-2 border-backGroundColor2 px-3">
          {/* 입력창 */}
          <TextInput
            ref={ref}
            value={value}
            onChangeText={onChange}
            placeholder="Search announcements..."
            placeholderTextColor={colors.customGray1}
            className="flex-1 pb-2 text-black body-md-regular"
            autoCapitalize="none"
            spellCheck={false}
            autoCorrect={false}
            returnKeyType="search"
            onSubmitEditing={onSubmitEditing}
          />

          {/* clear 버튼 */}
          {value && value.length > 0 && (
            <Pressable
              onPress={() => {
                onChange(''); // 입력창 비우기
                onClear?.(); // ✅ 부모에서 넘겨준 onClear 실행
              }}
              className="ml-2"
            >
              <MaterialIcons name="cancel" size={22} color={colors.customGray1} />
            </Pressable>
          )}

          {/* 검색 버튼 */}
          <Pressable onPress={onSubmitEditing} className="ml-2">
            <MaterialIcons name="search" size={24} color={colors.primaryBlue1} />
          </Pressable>
        </View>
      )}
    />
  );
});

SearchInput.displayName = 'SearchInput';

export default SearchInput;
