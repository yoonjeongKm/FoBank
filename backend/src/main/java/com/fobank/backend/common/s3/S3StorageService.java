package com.fobank.backend.common.s3;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import software.amazon.awssdk.core.ResponseInputStream;
import software.amazon.awssdk.core.sync.RequestBody;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.model.*;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

import java.io.InputStream;
import java.time.Duration;

@Service
@RequiredArgsConstructor
public class S3StorageService {
    private final S3Client s3;

    @Value("${app.aws.s3.bucket}") private String bucket;
    @Value("${app.aws.s3.kmsKeyId:}") private String kmsKeyId;

    public void upload(String key, InputStream is, long size, String contentType, boolean cacheLong) {
        PutObjectRequest.Builder b = PutObjectRequest.builder()
                .bucket(bucket).key(key)
                .contentType(contentType);
        if (cacheLong) b.cacheControl("public, max-age=31536000, immutable");
        if (!kmsKeyId.isBlank()) b.serverSideEncryption(ServerSideEncryption.AWS_KMS).ssekmsKeyId(kmsKeyId);
        s3.putObject(b.build(), RequestBody.fromInputStream(is, size));
    }

    public String presignedGet(S3Presigner presigner, String key, Duration ttl) {
        var req = GetObjectRequest.builder().bucket(bucket).key(key).build();
        return presigner.presignGetObject(b -> b.signatureDuration(ttl).getObjectRequest(req))
                .url().toString();
    }

    public HeadObjectResponse head(String key) {
        return s3.headObject(HeadObjectRequest.builder().bucket(bucket).key(key).build());
    }

    public ResponseInputStream<GetObjectResponse> openStream(String key) {
        return s3.getObject(GetObjectRequest.builder()
                .bucket(bucket).key(key).build());
    }

    public void delete(String key) {
        s3.deleteObject(DeleteObjectRequest.builder()
                .bucket(bucket).key(key).build());
    }

}
