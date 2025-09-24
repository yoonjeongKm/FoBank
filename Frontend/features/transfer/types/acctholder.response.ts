export interface AcctHolderResponse{
    status:number;
    message: string;
    data: {
        acctNo: string;
        bankCode: string;
        bankNmEn: string;
        acctHolder:string;
    };
}