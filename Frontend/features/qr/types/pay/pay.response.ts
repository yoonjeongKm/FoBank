import { Timestamp } from "react-native-reanimated/lib/typescript/commonTypes";

export interface PayResponse{
    status:number;
    message:string;
    data: {
        cardNo:string;
        mchtNm:string;
        cardTxntBalance:string;
        cardTxntCreatedAt:string;
    };
    
}

