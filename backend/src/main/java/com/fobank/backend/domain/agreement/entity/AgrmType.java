package com.fobank.backend.domain.agreement.entity;

/**
 * 약관 타입
 * - SERVICE: 서비스
 * - PRIVACY: 개인 정보
 * - MARKETING: 마케팅
 */
public enum AgrmType {

    COMMON,     // 통합 동의 (회원가입 시)
    IDENTITY,   // 본인인증 단계
    ASSET,      // 자산 연결 단계
    TRANSFER,   // 금융이체 단계
    SERVICE,    // 일반 서비스 이용 약관
    PRIVACY,    // 개인정보 수집/이용
    MARKETING   // 마케팅 정보

}


