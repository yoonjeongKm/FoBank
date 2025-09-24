import axiosInstance from "@/features/shared/api/axiosInstance";
import { TransferRequest } from "../types/transfer.request";
import { TransferResponse } from "../types/transfer.response";



//post /api/users/me/transfers 송금실행
export async function requestTransfer(
    body: TransferRequest,
):Promise<TransferResponse['data']>{
    const {data} = await axiosInstance.post<TransferResponse>(`/api/users/me/transfers`,
        body
    );
    return data.data;
}