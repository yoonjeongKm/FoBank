import { TextInput, View, Text } from 'react-native';
import { colors } from '@/constants/colors';

interface ForeignerRegFormInputProps {
  fullName: string; // 사용자 전체 이름 (표시용)
  arcNo: string; // 외국인등록번호 전체 (앞6 + 뒤7)
  issueDate: string; // 발급일자
  serialNo: string; // 일련번호
  onChangeArcNo: (val: string) => void;
  onChangeIssueDate: (val: string) => void;
  onChangeSerialNo: (val: string) => void;
  errorMessage?: string;
}

export default function ForeignerRegFormInput({
  fullName,
  arcNo,
  issueDate,
  serialNo,
  onChangeArcNo,
  onChangeIssueDate,
  onChangeSerialNo,
  errorMessage,
}: ForeignerRegFormInputProps) {
  // 외국인등록번호 앞/뒤 분리
  const frontNo = arcNo.slice(0, 6);
  const backNo = arcNo.slice(6, 13);

  // 뒷자리 마스킹 (첫 글자만 노출, 나머지는 *)
  const maskBackNo = (value: string) => {
    if (value.length === 0) return '';
    return value[0] + '*'.repeat(value.length - 1);
  };

  // 발급일자 자동 포맷 (YYYY-MM-DD)
  const formatIssueDate = (value: string) => {
    const digits = value.replace(/\D/g, '').slice(0, 8);
    if (digits.length <= 4) return digits;
    if (digits.length <= 6) return digits.slice(0, 4) + '-' + digits.slice(4);
    return digits.slice(0, 4) + '-' + digits.slice(4, 6) + '-' + digits.slice(6);
  };

  return (
    <View className="w-full">
      {/* 1. 등록된 이름 표시 */}
      <View className="mb-3 space-y-3">
        <Text className="text-customGray1 body-xs-medium">
          Name on Foreign Registration Card
        </Text>
        <View className="rounded-lg border border-gray-300 bg-gray-50 px-4 py-3">
          <Text className="text-gray-700 body-sm-medium">
            {fullName || 'Name not entered'}
          </Text>
        </View>
      </View>

      {/* 2. 외국인등록번호 */}
      <View className="mb-3 space-y-3">
        <Text className="text-customGray1 body-xs-medium">
          Foreign Registration Number <Text className="text-errorColor">*</Text>
        </Text>
        <View className="flex-row items-center gap-3">
          {/* 앞 6자리 */}
          <TextInput
            className="flex-1 rounded-lg border border-customGray1 px-4 py-3 text-black body-sm-medium"
            placeholder="First 6 digits (e.g., 900101)"
            placeholderTextColor={colors.customGray1}
            keyboardType="number-pad"
            maxLength={6}
            value={frontNo}
            onChangeText={(t) => {
              const onlyDigits = t.replace(/\D/g, '');
              onChangeArcNo(onlyDigits + backNo);
            }}
          />

          {/* 구분자 (-) */}
          <Text className="text-black body-md-medium">-</Text>

          {/* 뒤 7자리 */}
          <TextInput
            className="flex-1 rounded-lg border border-customGray1 px-4 py-3 text-black body-sm-medium"
            placeholder="Last 7 digits"
            placeholderTextColor={colors.customGray1}
            keyboardType="number-pad"
            maxLength={7}
            value={maskBackNo(backNo)} // 마스킹된 값 표시
            onChangeText={(t) => {
              const masked = maskBackNo(backNo);

              if (t.length > masked.length) {
                const newChar = t.slice(-1).replace(/\D/g, '');
                if (newChar) {
                  onChangeArcNo(frontNo + backNo + newChar);
                }
              } else {
                onChangeArcNo(frontNo + backNo.slice(0, -1));
              }
            }}
          />
        </View>
      </View>

      {/* 3. 발급일자 */}
      <View className="mb-3 space-y-3">
        <Text className="text-customGray1 body-xs-medium">
          Issue Date <Text className="text-errorColor">*</Text>
        </Text>
        <TextInput
          className="rounded-lg border border-customGray1 px-4 py-3 text-black body-sm-medium"
          placeholder="YYYY-MM-DD"
          placeholderTextColor={colors.customGray1}
          keyboardType="number-pad"
          maxLength={10}
          value={issueDate}
          onChangeText={(t) => onChangeIssueDate(formatIssueDate(t))}
        />
      </View>

      {/* 4. 일련번호 */}
      <View className="mb-3 space-y-3">
        <Text className="text-customGray1 body-xs-medium">Serial Number</Text>
        <TextInput
          className="rounded-lg border border-customGray1 px-4 py-3 text-black body-sm-medium"
          placeholder="Enter serial number"
          placeholderTextColor={colors.customGray1}
          keyboardType="number-pad"
          value={serialNo}
          onChangeText={(t) => onChangeSerialNo(t.replace(/\D/g, ''))}
        />
        <Text className="leading-snug text-customGray2 body-xxs-regular">
          The serial number is printed on the back of the card.{'\n'}
          Registration cards issued before January 1, 2011 can be verified without entering the serial number.
        </Text>
      </View>

      {/* 공통 에러 메시지 */}
      {errorMessage && <Text className="mt-1 text-errorColor body-xxs-medium">{errorMessage}</Text>}
    </View>
  );
}
