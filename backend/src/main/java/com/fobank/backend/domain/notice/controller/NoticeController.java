package com.fobank.backend.domain.notice.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.notice.dto.*;
import com.fobank.backend.domain.notice.service.NoticeQueryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "Notice", description = "공지사항 관련 API")
@RestController
@RequestMapping("/api/notice")
@RequiredArgsConstructor
public class NoticeController {

    private final NoticeQueryService noticeQueryService;

    @Operation(summary = "공지사항 목록 조회", description = "공지사항 목록을 조회합니다. 페이지네이션 및 필터링이 가능합니다. page, size 중 하나가 null 이면 전체 목록을 반환합니다.")
    @GetMapping
    public ResponseEntity<ApiResponseDTO<NoticeListResponseDTO>> noticeListOrSearch(
            @RequestParam(required = false) Integer page,
            @RequestParam(required = false) Integer size,
            @RequestParam(required = false) Short ctgId, // 카테고리명(부분일치)
            @RequestParam(required = false) String keyword // 검색어(제목 or 본문)
    ){

        NoticeListResponseDTO data = noticeQueryService.getListOrSearch(page, size, ctgId, keyword);
        ApiResponseDTO<NoticeListResponseDTO> body = ApiResponseDTO.success(SuccessCode.NOTICE_LIST_RETRIEVED, data);
        return ResponseEntity.status(body.httpStatus()).body(body);
    }



}
