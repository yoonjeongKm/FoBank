interface CheckBoxProps {
  checked: boolean; // 체크 여부
  onToggle: () => void; // 체크박스 토글 핸들러
  size?: number; // 아이콘 크기 (옵션)
  activeColor?: string; // 활성화 색상 (옵션)
  inactiveColor?: string; // 비활성화 색상 (옵션)
}
export { CheckBoxProps };
