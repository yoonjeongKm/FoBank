
export interface BankInfoForChoose{
    bankNm: string;
    bankNmEn:string;
    bankCode:string;
    bankLogoUrl:string;
}


export interface BankListResponse{
     status: number;
     message: string;
     data:BankInfoForChoose[];
}