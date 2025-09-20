package com.fobank.backend.domain.notice.service;

import com.fobank.backend.common.exception.CustomException;
import com.fobank.backend.common.response.ErrorCode;
import com.fobank.backend.domain.notice.repository.NoticeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class NoticeCommandService {
    private final NoticeRepository noticeRepository;

    @Transactional
    public void deleteNotice(Long noticeId) {
        if(!noticeRepository.existsById(noticeId)) {
            throw new CustomException(ErrorCode.NOTICE_NOT_FOUND);
        }
        noticeRepository.deleteById(noticeId);
    }
}
