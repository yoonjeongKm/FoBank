package com.fobank.backend.domain.notice.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.notice.dto.*;
import com.fobank.backend.domain.notice.service.NoticeCommandService;
import com.fobank.backend.domain.notice.service.NoticeQueryService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import io.swagger.v3.oas.annotations.media.Schema;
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
    private final NoticeCommandService noticeCommandService;

    @Operation(summary = "공지사항 목록 조회", description = "공지사항 목록을 조회합니다. 페이지네이션 및 필터링이 가능합니다. page, size 중 하나가 null 이면 전체 목록을 반환합니다.")
    @GetMapping
    public ResponseEntity<ApiResponseDTO<NoticeListResponseDTO>> noticeListOrSearch(
            @Parameter(
                    description = "조회할 페이지 번호(1부터). null이면 전체 반환 로직 동작",
                    example = "1",
                    schema = @Schema(minimum = "1")
            )
            @RequestParam(required = false) Integer page,

            @Parameter(
                    description = "페이지당 항목 수. null이면 전체 반환 로직 동작",
                    example = "10",
                    schema = @Schema(minimum = "1", maximum = "100")
            )
            @RequestParam(required = false) Integer size,

            @Parameter(
                    description = "카테고리 ID(숫자). 1=Visa, 2=Healthcare, 3=Tax, 4=Safety, 5=Housing, 6=Jobs, 7=Others",
                    example = "1"
            )
            @RequestParam(required = false) Short ctgId,

            @Parameter(
                    description = "검색 키워드(제목/본문 대상). 공백/미지정 시 검색 미적용",
                    example = "korea"
            )
            @RequestParam(required = false) String keyword
    ){

        NoticeListResponseDTO data = noticeQueryService.getListOrSearch(page, size, ctgId, keyword);
        ApiResponseDTO<NoticeListResponseDTO> body = ApiResponseDTO.success(SuccessCode.NOTICE_LIST_RETRIEVED, data);
        return ResponseEntity.status(body.httpStatus()).body(body);
    }

    @Operation(summary = "공지사항 상세 조회", description = "공지사항 ID로 상세 내용을 조회합니다.")
    @GetMapping("/{noticeId}")
    public ResponseEntity<ApiResponseDTO<NoticeDetailResponseDTO>> noticeDetail(
            @Parameter(
                    in = ParameterIn.PATH,
                    description = "조회할 공지사항 ID",
                    example = "32",
                    required = true
            )
            @PathVariable Long noticeId
    ){
        NoticeDetailResponseDTO data = noticeQueryService.getDetail(noticeId);
        ApiResponseDTO<NoticeDetailResponseDTO> body = ApiResponseDTO.success(SuccessCode.NOTICE_DETAIL_RETRIEVED, data);
        return ResponseEntity.status(body.httpStatus()).body(body);
    }

    @DeleteMapping("/{noticeId}")
    @Operation(summary = "공지사항 삭제", description = "공지사항을 영구 삭제합니다. Swagger/Postman에서만 사용(관리자 전용).")
    public ResponseEntity<ApiResponseDTO<Void>> deleteNotice(
            @Parameter(
                    in = ParameterIn.PATH,
                    description = "삭제할 공지사항 ID",
                    example = "32",
                    required = true
            )
            @PathVariable Long noticeId
    ) {
        noticeCommandService.deleteNotice(noticeId);
        ApiResponseDTO<Void> body = ApiResponseDTO.success(SuccessCode.NOTICE_DELETED);
        return ResponseEntity.status(body.httpStatus()).body(body);
    }

}
