import { useMutation } from '@tanstack/react-query';

import { getAvailableAccountList } from '@/features/asset/api/asset.api';
import { getAvailableLinkCardList } from '@/features/asset/api/card.api';

export function useAssetLinkQuery() {
  return useMutation({
    mutationFn: async () => {
      const [asset, card] = await Promise.all([
        getAvailableLinkCardList(),
        getAvailableAccountList(),
      ]);
      return { asset, card };
    },
  });
}
