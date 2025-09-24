import axiosInstance from "@/features/shared/api/axiosInstance";
import { MyAccountListResponse } from "../types/myacctlist.response";

//get /api/users/me/accounts
export async function getMyAccountList():Promise<MyAccountListResponse['data']> {
    const {data} =await axiosInstance.get<MyAccountListResponse>(`/api/users/me/accounts`);
    return data.data;
}