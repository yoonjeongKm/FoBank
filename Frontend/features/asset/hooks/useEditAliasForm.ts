import type { UseFormReturn } from 'react-hook-form';
import { useForm } from 'react-hook-form';

import type { AccountNickPatchRequest } from '@/features/asset/types/account/myAcct.request.dto';

/**
 * 계좌 별칭 수정 폼 훅
 * @param defaultValues - acctNo, acctNick 초기값
 */
export function useEditAliasForm(
  defaultValues: AccountNickPatchRequest,
): UseFormReturn<AccountNickPatchRequest> {
  return useForm<AccountNickPatchRequest>({
    defaultValues,
  });
}
