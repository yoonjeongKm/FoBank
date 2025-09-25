export interface TransferRequest{
    acctTxntBalance: number;
    fromBankCode:string;
    fromAcctNo:string;
    toBankCode:string;
    toAcctNo:string;
    acctHolder:string;
}