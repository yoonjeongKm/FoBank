/**
 * 앱에서 사용하는 색상 팔레트
 *
 * 이 객체는 앱 전체에서 일관된 색상 사용을 보장합니다:
 *         primaryBlue1: '#4A84FF',   // 브랜드 대표색, 버튼(default), 강조 문구
 *         primaryBlue2: '#246EFF',   // 버튼(active), 출금, 하락
 *         errorColor: '#DD5657',     // 경고, 상승, 탈퇴, 입금, 삭제
 *         backGroundColor1: '#FFFFFF', // 섹션 존재X -> 배경색, 섹션 존재 -> 섹션색
 *         backGroundColor2: '#ECF0FB', // 섹션 존재 -> 배경색
 *         customGray1: '#8C8C8C',    // Disabled 버튼의 문구, 상태
 *         customGray2: '#FAFAFA',    // 로고 배경
 *
 * 왜 이렇게 작성했는가:
 * - nativewind 를 사용해도 가끔 rgb 값으로 값을 넣어줘야 하는 상황이 필요하기 때문
 * - 색상 변경 시 한 곳에서만 수정하면 됨
 * - 디자인 시스템 구축을 위한 기반
 */
const colors = {
  black: '#000000',
  primaryBlue1: '#4A84FF',
  primaryBlue2: '#246EFF',
  errorColor: '#DD5657',
  backGroundColor1: '#FFFFFF',
  backGroundColor2: '#ECF0FB',
  customGray1: '#8C8C8C',
  customGray2: '#FAFAFA',
};
export { colors };
