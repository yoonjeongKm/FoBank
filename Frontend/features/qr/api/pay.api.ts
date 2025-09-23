import axiosInstance from "@/features/shared/api/axiosInstance";
import { PayRequest } from "../types/pay/pay.request";
import { PayResponse } from "../types/pay/pay.response";

//post /api/users/me/cards/{cardId}/payment   카드결제
export async function requestPay(
    cardId:string,
    bodys : PayRequest,
): Promise<PayResponse['data']>{
    const {data} =await axiosInstance.post<PayResponse>(`/api/users/me/cards/${cardId}/payment`,
    bodys );
    return data.data;
}


