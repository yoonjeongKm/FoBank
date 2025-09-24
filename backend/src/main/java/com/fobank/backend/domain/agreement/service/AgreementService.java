package com.fobank.backend.domain.agreement.service;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.domain.agreement.dto.AgreementRequestDTO;
import com.fobank.backend.domain.agreement.dto.AgreementResponseDTO;
import com.fobank.backend.domain.agreement.dto.UserAgreementRequestDTO;
import com.fobank.backend.domain.agreement.dto.UserAgreementResponseDTO;
import com.fobank.backend.domain.agreement.entity.Agreement;
import com.fobank.backend.domain.agreement.entity.AgrmType;
import com.fobank.backend.domain.agreement.entity.UserAgreement;
import com.fobank.backend.domain.agreement.repository.AgreementRepository;
import com.fobank.backend.domain.agreement.repository.UserAgreementRepository;
import com.fobank.backend.domain.user.entity.User;
import com.fobank.backend.domain.user.repository.UserRepository;
import jakarta.transaction.Transactional;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AgreementService {

    private final AgreementRepository agreementRepository;
    private final UserAgreementRepository userAgreementRepository;
    private final UserRepository userRepository;

    /**
     * 약관 목록 조회
     */
    public List<AgreementResponseDTO> getAgreements(String type) {
        List<Agreement> agreements;
        try {
            // null 또는 빈 문자열이면 전체 조회
            if (type == null || type.trim().isEmpty()) {
                agreements = agreementRepository.findAll();
            } else {
                AgrmType agrmType = AgrmType.valueOf(type.toUpperCase());
                agreements = agreementRepository.findByAgrmType(agrmType);
            }
        } catch (IllegalArgumentException e) {
            throw new CustomException(ErrorCode.AGREEMENT_TYPE_INVALID);
        }

        return agreements.stream()
                .map(AgreementResponseDTO::from)
                .collect(Collectors.toList());
    }

    /**
     * 사용자 약관 동의 등록/수정
     * - 로그인된 사용자 기준으로 특정 약관에 대한 동의 여부를 저장
     * - 기존 동의가 있으면 수정, 없으면 새로 등록
     * - 금융 서비스 특성상 최초 동의 일자는 보존하는 것이 중요하므로,
     * 최초 동의 시점에만 agreedAt을 기록하고 이후 수정 시에는 갱신하지 않음
     */
    @Transactional
    public UserAgreementResponseDTO saveUserAgreement(Long userId, UserAgreementRequestDTO request) {
        // 1. 사용자 조회 (없으면 USER_NOT_FOUND 예외 발생)
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new CustomException(ErrorCode.USER_NOT_FOUND));

        // 2. 약관 조회 (없으면 AGREEMENT_NOT_FOUND 예외 발생)
        Agreement agreement = agreementRepository.findById(request.getAgrmId())
                .orElseThrow(() -> new CustomException(ErrorCode.AGREEMENT_NOT_FOUND));

        // 3. 기존 사용자 약관 동의 내역 조회
        //    - 이미 해당 약관에 대한 동의/거부 기록이 있으면 가져오고
        //    - 없으면 새 엔티티 생성
        UserAgreement userAgreement = userAgreementRepository.findByUserAndAgreement(user, agreement)
                .orElse(UserAgreement.builder()
                        .user(user)
                        .agreement(agreement)
                        .build());

        // 4. 동의 여부 업데이트
        userAgreement.setIsAgreed(request.getIsAgreed());

        // 5. 동의 일자 처리
        //    - 최초로 동의하는 경우에만 현재 시각 기록
        //    - 이후 수정(거부 → 동의, 동의 → 거부) 시에는 최초 동의 시각을 보존
        if (userAgreement.getAgreedAt() == null && Boolean.TRUE.equals(request.getIsAgreed())) {
            userAgreement.setAgreedAt(LocalDateTime.now());
        }

        // 6. 저장
        UserAgreement saved = userAgreementRepository.save(userAgreement);

        // 7. 응답 DTO 변환 및 반환
        return UserAgreementResponseDTO.from(saved);
    }

    /**
     * 약관 내용 등록 (관리자 전용 기능)
     * - 관리자가 새로운 약관(서비스 이용약관, 개인정보 수집/이용, 마케팅 등)을 DB에 등록
     * - 약관 코드는 agrmCode 로 식별 (예: COMMON_01, SERVICE_01)
     * - 약관 타입은 Enum(AgrmType)으로 구분 (SERVICE, PRIVACY, MARKETING 등)
     * - 필수 여부(isRequired)까지 함께 저장
     *
     * @param request 관리자가 입력한 약관 등록 요청 DTO
     * @return 저장된 약관 정보를 담은 AgreementResponseDTO
     */
    @Transactional
    public AgreementResponseDTO createAgreement(AgreementRequestDTO request) {

        // 1. 코드 중복 체크
        if (agreementRepository.existsByAgrmCode(request.getAgrmCode())) {
            throw new CustomException(ErrorCode.AGREEMENT_ALREADY_EXISTS);
        }

        // 2. 엔티티 생성
        Agreement agreement = Agreement.builder()
                .agrmContent(request.getAgrmContent())
                .agrmCode(request.getAgrmCode())
                .agrmType(request.getAgrmType())
                .isRequired(request.getIsRequired())
                .build();

        try {
            Agreement saved = agreementRepository.save(agreement);
            return AgreementResponseDTO.from(saved);
        } catch (Exception e) {
            throw new CustomException(ErrorCode.AGREEMENT_CREATE_FAILED);
        }

    }
}

