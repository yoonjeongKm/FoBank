package com.fobank.backend.domain.file.controller;

import com.fobank.backend.common.s3.S3StorageService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.InputStreamResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.util.StringUtils;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.services.s3.model.HeadObjectResponse;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.LocalDate;
import java.util.Map;
import java.util.UUID;

@Tag(name = "S3 파일", description = "S3 파일 관련 API ")
@RestController
@RequiredArgsConstructor
@RequestMapping("/api/files")
public class FileController {

    private final S3StorageService storage;
    private final S3Presigner presigner;

    @Value("${app.aws.s3.bucket}") private String bucket;
    @Value("${app.aws.s3.privatePrefix}") private String privatePrefix;
    @Value("${app.aws.cloudfront.domain}") private String cfDomain;

    // 키 규칙: <prefix>/<yyyy/MM/dd>/<uuid>-<original>
    private String buildKey(String basePrefix, String original) {
        String safeName = StringUtils.hasText(original) ? original.replace(" ", "_") : "file";
        String date = LocalDate.now().toString().replace("-", "/"); // yyyy/MM/dd
        return String.format("%s%s/%s-%s", basePrefix, date, UUID.randomUUID(), safeName);
    }

    /** 업로드 (visibility=public|private) */
    @Operation(summary = "파일 업로드", description = "S3에 파일을 업로드합니다. visibility 파라미터로 공개 여부를 설정할 수 있습니다. public으로 업로드 시 CloudFront 도메인으로 바로 접근 가능합니다.")
    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String, String> upload(@RequestParam("file") MultipartFile file,
                                      @RequestParam(defaultValue = "private") String visibility) throws Exception {
        boolean isPublic = "public".equalsIgnoreCase(visibility);
        String prefix = isPublic ? "public/" : (privatePrefix.endsWith("/") ? privatePrefix : privatePrefix + "/");
        String key = buildKey(prefix, file.getOriginalFilename());

        String contentType = file.getContentType() != null ? file.getContentType() : MediaType.APPLICATION_OCTET_STREAM_VALUE;
        storage.upload(key, file.getInputStream(), file.getSize(), contentType, isPublic);

        String url = isPublic
                ? "https://" + cfDomain + "/" + key
                : storage.presignedGet(presigner, key, Duration.ofMinutes(10));

        return Map.of(
                "bucket", bucket,
                "key", key,
                "s3Uri", "s3://" + bucket + "/" + key,
                "url", url,
                "visibility", isPublic ? "public" : "private"
        );
    }

    /** 메타 조회 */
    @Operation(summary = "파일 메타 조회", description = "S3에 저장된 파일의 메타 정보를 조회합니다. 파일 크기, 콘텐츠 타입, ETag, CloudFront URL 등을 반환합니다.")
    @GetMapping("/meta")
    public Map<String, Object> meta(@RequestParam String key) {
        HeadObjectResponse h = storage.head(key);
        return Map.of(
                "key", key,
                "size", h.contentLength(),
                "contentType", h.contentType(),
                "eTag", h.eTag(),
                "cloudfrontUrl", "https://" + cfDomain + "/" + key
        );
    }

    /** 프리사인드 다운로드 URL 발급 */
    @Operation(summary = "프리사인드 다운로드 URL 발급", description = "지정한 키의 파일에 접근할 수 있는 프리사인드 URL을 발급합니다. expiresSec 파라미터로 URL 유효 기간(초)을 설정할 수 있습니다. 주로 private 파일 접근용으로 사용됩니다.")
    @GetMapping("/presign")
    public Map<String, String> presign(@RequestParam String key,
                                       @RequestParam(defaultValue = "600") long expiresSec) {
        String url = storage.presignedGet(presigner, key, Duration.ofSeconds(expiresSec));
        return Map.of("key", key, "url", url, "expiresIn", String.valueOf(expiresSec));
    }

    /** 직접 스트리밍 다운로드 (소규모 파일용) */
    @Operation(summary = "파일 직접 다운로드", description = "지정한 키의 파일을 직접 스트리밍하여 다운로드합니다. 소규모 파일에 적합하며, 대용량 파일은 프리사인드 URL 방식을 권장합니다.")
    @GetMapping("/stream")
    public ResponseEntity<InputStreamResource> stream(@RequestParam String key) {
        var in = storage.openStream(key);
        String filename = key.contains("/") ? key.substring(key.lastIndexOf('/') + 1) : key;
        String encoded = URLEncoder.encode(filename, StandardCharsets.UTF_8);
        return ResponseEntity.ok()
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename*=UTF-8''" + encoded)
                .contentType(MediaType.parseMediaType(in.response().contentType()))
                .contentLength(in.response().contentLength())
                .body(new InputStreamResource(in));
    }

    /** 삭제 */
    @Operation(summary = "파일 삭제", description = "지정한 키의 파일을 S3에서 삭제합니다.")
    @DeleteMapping
    public Map<String, String> delete(@RequestParam String key) {
        storage.delete(key);
        return Map.of("deleted", key);
    }
}
