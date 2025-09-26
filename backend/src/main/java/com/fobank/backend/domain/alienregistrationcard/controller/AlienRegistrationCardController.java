package com.fobank.backend.domain.alienregistrationcard.controller;

import com.fobank.backend.common.response.ApiResponseDTO;
import com.fobank.backend.common.response.SuccessCode;
import com.fobank.backend.domain.alienregistrationcard.dto.ArcVerifyRequestDTO;
import com.fobank.backend.domain.alienregistrationcard.dto.ArcVerifyResponseDTO;
import com.fobank.backend.domain.alienregistrationcard.service.AlienRegistrationCardService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.parameters.RequestBody;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@Tag(name = "외국인등록증")
@RestController
@RequestMapping("/api/arc")
@RequiredArgsConstructor
public class AlienRegistrationCardController {

    private final AlienRegistrationCardService alienRegistrationCardService;

    @Operation(
            summary = "외국인등록증 정보 검증",
            description = "프론트로부터 받은 외국인등록증 정보(성명, 카드번호, 발급일, 일련번호)가 DB 값과 모두 일치하는지 검증합니다."
    )
    @ApiResponses({
            @ApiResponse(
                    responseCode = "200",
                    description = "검증 성공",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ApiResponseDTO.class),
                            examples = @ExampleObject(
                                    name = "성공 응답 예시",
                                    value = """
                    {
                      "status": 200,
                      "message": "외국인등록증 진위여부 확인이 완료되었습니다.",
                      "data": {
                        "matched": true
                      }
                    }
                    """
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "400",
                    description = "잘못된 요청(날짜 형식 오류 등)",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ApiResponseDTO.class),
                            examples = @ExampleObject(
                                    name = "잘못된 날짜 형식",
                                    value = """
                    {
                      "status": 400,
                      "message": "arcIssueDate는 yyyy-MM-dd 형식이어야 합니다."
                    }
                    """
                            )
                    )
            ),
            @ApiResponse(
                    responseCode = "404",
                    description = "일치하는 데이터 없음(ARC_NOT_FOUND)",
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ApiResponseDTO.class),
                            examples = @ExampleObject(
                                    name = "불일치(또는 미존재)",
                                    value = """
                    {
                      "status": 404,
                      "message": "외국인등록증 정보를 찾을 수 없습니다."
                    }
                    """
                            )
                    )
            )
    })
    @PostMapping("/verify")
    public ResponseEntity<ApiResponseDTO<ArcVerifyResponseDTO>> verifyArc(
            @RequestBody(
                    required = true,
                    content = @Content(
                            mediaType = "application/json",
                            schema = @Schema(implementation = ArcVerifyRequestDTO.class),
                            examples = {
                                    @ExampleObject( // 성공 요청 예시
                                            name = "성공 요청 예시",
                                            value = """
                        {
                          "arcNm": "MCCARTHY LUCAS E-LLIOT",
                          "arcNo": "010516580965",
                          "arcIssueDate": "2024-05-28",
                          "arcSerialNo": null
                        }
                        """
                                    ),
                                    @ExampleObject( // 날짜 형식 오류
                                            name = "잘못된 날짜 형식",
                                            value = """
                        {
                          "arcNm": "MCCARTHY LUCAS E-LLIOT",
                          "arcNo": "010516580965",
                          "arcIssueDate": "string",
                          "arcSerialNo": null
                        }
                        """
                                    ),
                                    @ExampleObject( // 불일치(arcNo 오탈자)
                                            name = "불일치 케이스",
                                            value = """
                        {
                          "arcNm": "MCCARTHY LUCAS E-LLIOT",
                          "arcNo": "010516580966",
                          "arcIssueDate": "2024-05-28",
                          "arcSerialNo": null
                        }
                        """
                                    )
                            }
                    )
            )
            @org.springframework.web.bind.annotation.RequestBody ArcVerifyRequestDTO requestDTO
    ) {
        ArcVerifyResponseDTO data = alienRegistrationCardService.verifyArc(requestDTO);
        ApiResponseDTO<ArcVerifyResponseDTO> body = ApiResponseDTO.success(SuccessCode.ARC_VERIFIED, data);
        return ResponseEntity.status(body.httpStatus()).body(body);
    }
}
