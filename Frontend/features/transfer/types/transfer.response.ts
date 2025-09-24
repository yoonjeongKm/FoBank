export interface TransferResponse{
    status:number;
    message:string;
    data: {
        acctTxntUniqueNo: number;
        acctTxntBalance: number;
        fromBanckCode: string;
        fromBankNmEn: string;
        fromAcctNo: string;
        toBankCode: string;
        toBankNmEn: string;
        toAcctNo: string;
        acctHolder: string;
        acctTxntCreatedAt: string;
    };
}