import dayjs from 'dayjs';

/**
 * 날짜 문자열을 한국어 형식으로 포맷팅하는 유틸리티 함수
 * @param dateString - 포맷팅할 날짜 문자열
 * @returns day와 time 정보를 포함한 객체
 */
export const formatDateTime = (dateString: string) => {
  const time = dayjs(dateString).format('HH:mm');
  const day = dayjs(dateString).locale('en').format('D ddd'); // "2 Tue"

  return { time, day };
};

/**
 * 날짜만 포맷팅하는 함수
 * @param dateString - 포맷팅할 날짜 문자열
 * @returns 포맷팅된 날짜 문자열
 */
export const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('ko-KR', {
    month: 'long',
    day: 'numeric',
    weekday: 'short',
  });
};

/**
 * 시간만 포맷팅하는 함수
 * @param dateString - 포맷팅할 날짜 문자열
 * @returns 포맷팅된 시간 문자열
 */
export const formatTime = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleTimeString('ko-KR', {
    hour: '2-digit',
    minute: '2-digit',
  });
};
