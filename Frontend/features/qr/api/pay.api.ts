import axiosInstance from "@/features/shared/api/axiosInstance";
import { PayRequest } from "../types/pay/pay.request";
import { PayResponse } from "../types/pay/pay.response";

//post /api/users/me/cards/payments  카드결제
export async function requestPay(
    body : PayRequest,
): Promise<PayResponse['data']>{
    const {data} =await axiosInstance.post<PayResponse>(`/api/users/me/cards/payments`,
    body );
    return data.data;
}


