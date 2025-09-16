package com.fobank.backend.domain.file.controller;

import com.fobank.backend.common.s3.S3StorageService;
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

    /** 프리사인드 다운로드 URL 발급 (private에 권장) */
    @GetMapping("/presign")
    public Map<String, String> presign(@RequestParam String key,
                                       @RequestParam(defaultValue = "600") long expiresSec) {
        String url = storage.presignedGet(presigner, key, Duration.ofSeconds(expiresSec));
        return Map.of("key", key, "url", url, "expiresIn", String.valueOf(expiresSec));
    }

    /** 직접 스트리밍 다운로드 (소규모 파일용) */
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
    @DeleteMapping
    public Map<String, String> delete(@RequestParam String key) {
        storage.delete(key);
        return Map.of("deleted", key);
    }
}
