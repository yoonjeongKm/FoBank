package com.fobank.backend.domain.file.controller;

import com.fobank.backend.common.s3.S3StorageService;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

import java.time.Duration;
import java.util.Map;
import java.util.UUID;

@RestController
@RequiredArgsConstructor
@RequestMapping("/ops/s3")
public class S3OpsController {
    private final S3StorageService storage;
    private final S3Presigner presigner;

    @Value("${app.aws.s3.bucket}") private String bucket;
    @Value("${app.aws.s3.privatePrefix}") private String privatePrefix;
    @Value("${app.aws.cloudfront.domain}") private String cfDomain;

    /** 1) 버킷 접근 확인 */
    @GetMapping("/ping")
    public Map<String,Object> ping() {
        return Map.of("bucket", bucket, "ok", true);
    }

    /** 2) 공개 업로드(CloudFront로 바로 보이게) : /ops/s3/upload?public=true */
    @PostMapping(value="/upload", consumes= MediaType.MULTIPART_FORM_DATA_VALUE)
    public Map<String,String> upload(@RequestParam("file") MultipartFile file,
                                     @RequestParam(defaultValue = "false") boolean pub) throws Exception {
        String name = UUID.randomUUID() + "-" + file.getOriginalFilename();
        String key = (pub ? "public/" : privatePrefix) + name;

        storage.upload(key, file.getInputStream(), file.getSize(), file.getContentType(), pub);

        String s3uri = "s3://" + bucket + "/" + key;
        String cf = pub ? ("https://" + cfDomain + "/" + key) : null;
        String presigned = pub ? null : storage.presignedGet(presigner, key, Duration.ofMinutes(10));

        return Map.of(
                "key", key,
                "s3", s3uri,
                "cloudfrontUrl", cf == null ? "" : cf,
                "presignedGet", presigned == null ? "" : presigned
        );
    }

    /** 3) 이미 올려둔 파일 메타 확인(예: banks/shinhan.svg) */
    @GetMapping("/head")
    public Map<String,Object> head(@RequestParam String key) {
        var h = storage.head(key);
        return Map.of(
                "key", key,
                "size", h.contentLength(),
                "type", h.contentType(),
                "eTag", h.eTag(),
                "cloudfrontUrl", "https://" + cfDomain + "/" + key
        );
    }
}
