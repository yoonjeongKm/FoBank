// 사용자 정보 조회 응답 DTO
export interface UserInfoResponseDTO {
    // 사용자 기본 정보
    readonly email: string;
    readonly phoneNo: string;
    readonly fullNm: string;
    readonly firstNm: string;
    readonly middleNm: string | null;
    readonly lastNm: string;
    readonly preferredLang: string;

    // 계정 상태 정보
    readonly isActive: boolean;
    readonly anonymized: boolean;
    readonly isLocked: boolean;

    // 대표 자산 정보
    readonly primaryAcctId: number | null;
    readonly primaryCardId: number | null;
}

// API 응답 래퍼 타입
export interface UserInfoApiResponse {
    readonly status: number;
    readonly message: string;
    readonly data: UserInfoResponseDTO;
}
