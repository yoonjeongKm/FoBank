package com.fobank.backend.domain.alienregistrationcard.service;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.domain.alienregistrationcard.dto.ArcVerifyRequestDTO;
import com.fobank.backend.domain.alienregistrationcard.dto.ArcVerifyResponseDTO;
import com.fobank.backend.domain.alienregistrationcard.entity.AlienRegistrationCard;
import com.fobank.backend.domain.alienregistrationcard.repository.AlienRegistrationCardRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.time.LocalDate;
import java.time.format.DateTimeParseException;
import java.util.Arrays;
import java.util.Objects;

@Service
@Transactional(readOnly = true)
@RequiredArgsConstructor
public class AlienRegistrationCardService {

    private final AlienRegistrationCardRepository alienRegistrationCardRepository;

    public ArcVerifyResponseDTO verifyArc(ArcVerifyRequestDTO req) {
        // 0) 필수값 가드
        final String name = requiredTrim(req.getArcNm(), ErrorCode.INVALID_REQUEST_PARAM);
        final String issueDateStr = requiredTrim(req.getArcIssueDate(), ErrorCode.INVALID_DATE_FORMAT);
        final String arcNoStr = requiredTrim(req.getArcNo(), ErrorCode.INVALID_REQUEST_PARAM);
        final String serial = nullableTrim(req.getArcSerialNo());

        // 1) 변환/정규화
        final LocalDate issueDate = parseDateOrBadRequest(issueDateStr);
        final byte[] arcNoBytes = arcNoStr.getBytes(StandardCharsets.UTF_8);

        // 2) DB 조회(arc_no 기준)
        final AlienRegistrationCard arc = alienRegistrationCardRepository
                .findByArcNo(arcNoBytes)
                .orElseThrow(() -> new CustomException(ErrorCode.ARC_NOT_FOUND));

        // 3) 필드별 매칭
        final boolean noOk    = Arrays.equals(arc.getArcNo(), arcNoBytes);
        final boolean nmOk    = equalsIgnoreSpaceCase(arc.getArcNm(), name);
        final boolean dateOk  = issueDate.equals(arc.getArcIssueDate());
        final boolean serialOk= Objects.equals(arc.getArcSerialNo(), serial);

        if (!(noOk && nmOk && dateOk && serialOk)) {
            // 필요시 ARC_MISMATCH 같은 에러코드 분리 권장
            throw new CustomException(ErrorCode.ARC_NOT_FOUND);
        }

        return ArcVerifyResponseDTO.builder()
                .matched(true)
                .build();
    }

    // ====== 유틸 ======
    private static String requiredTrim(String s, ErrorCode onError) {
        if (s == null || s.trim().isEmpty()) throw new CustomException(onError);
        return s.trim();
    }
    private static String nullableTrim(String s) {
        if (s == null) return null;
        final String t = s.trim();
        return t.isEmpty() ? null : t;
    }
    private static LocalDate parseDateOrBadRequest(String yyyyMMdd) {
        try {
            return LocalDate.parse(yyyyMMdd); // ISO yyyy-MM-dd
        } catch (DateTimeParseException e) {
            throw new CustomException(ErrorCode.INVALID_DATE_FORMAT);
        }
    }
    private static boolean equalsIgnoreSpaceCase(String a, String b) {
        if (a == null || b == null) return false;
        // 공백 통일 + 대소문자 무시
        return removeSpaces(a).equalsIgnoreCase(removeSpaces(b));
    }
    private static String removeSpaces(String s) {
        // 내부 모든 공백 제거(정규식 비용 줄이기)
        StringBuilder sb = new StringBuilder(s.length());
        for (int i = 0; i < s.length(); i++) {
            char c = s.charAt(i);
            if (!Character.isWhitespace(c)) sb.append(c);
        }
        return sb.toString();
    }
}
