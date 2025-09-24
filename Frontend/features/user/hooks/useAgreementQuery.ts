import { useQuery } from '@tanstack/react-query';
import { getAgreementList } from '@/features/user/api/agreement.api';
import type { AgreementItem } from '@/features/user/types/agreementList.model';
import type { AgreementResponse } from '@/features/user/types/agreement.response.dto';

/**
 * 약관 목록 조회 훅
 * @param type - 선택적 파라미터 (SERVICE, PRIVACY, MARKETING)
 */
export function useAgreementList(type?: string) {
  return useQuery({
    queryKey: ['agreements', type], // 캐싱 키
    queryFn: () => getAgreementList({ type }),
    select: (data: AgreementResponse[]): AgreementItem[] =>
      data.map((item) => ({
        agrmId: item.agrmId,
        agrmCode: item.agrmCode,
        agrmContent: item.agrmContent,
        agrmType: item.agrmType,
        isRequired: item.isRequired,
        isAgreed: false, // 초기값 (사용자가 동의 전)
        agreedAt: '', // 아직 동의 안 했으니 빈 문자열
      })),
  });
}
