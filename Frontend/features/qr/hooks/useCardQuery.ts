import { useQuery } from "@tanstack/react-query";
import { MyCardListResponse } from "../types/card/mycard.response";
import { cardQueryKeys } from "../constants/cardQueryKeys";
import { getMyCardList } from "../api/mycard.api";

export function useMyCardList(){
    return useQuery<MyCardListResponse['data']>({
    queryKey: [cardQueryKeys.CARD, cardQueryKeys.MY_LIST],
    queryFn: getMyCardList,           
  });
}