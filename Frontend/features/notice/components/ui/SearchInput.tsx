import React, { forwardRef } from 'react';
import { Controller, useFormContext } from 'react-hook-form';
import { TextInput } from 'react-native';
import InputField from './InputField';

interface SearchInputProps {
  onSubmitEditing?: () => void;
}

const SearchInput = forwardRef<TextInput, SearchInputProps>((props, ref) => {
  const { control } = useFormContext();

  return (
    <Controller
      name="keyword"
      control={control}
      render={({ field: { onChange, value } }) => (
        <InputField
          ref={ref}
          value={value}
          onChangeText={onChange}
          placeholder="Search announcements..."
          onSubmitEditing={props.onSubmitEditing}
        />
      )}
    />
  );
});

SearchInput.displayName = 'SearchInput';

export default SearchInput;
