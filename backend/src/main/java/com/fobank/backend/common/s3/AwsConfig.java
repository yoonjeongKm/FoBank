package com.fobank.backend.common.s3;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import software.amazon.awssdk.auth.credentials.AwsBasicCredentials;
import software.amazon.awssdk.auth.credentials.AwsCredentialsProvider;
import software.amazon.awssdk.auth.credentials.DefaultCredentialsProvider;
import software.amazon.awssdk.auth.credentials.StaticCredentialsProvider;
import software.amazon.awssdk.regions.Region;
import software.amazon.awssdk.services.s3.S3Client;
import software.amazon.awssdk.services.s3.presigner.S3Presigner;

@Configuration
public class AwsConfig {

    @Value("${app.aws.region}")
    private String region;

    @Value("${app.aws.credentials.accessKeyId:}")
    private String accessKeyId;

    @Value("${app.aws.credentials.secretAccessKey:}")
    private String secretAccessKey;

    @Bean
    public Region awsRegion() {
        return Region.of(region);
    }

    @Bean
    public AwsCredentialsProvider awsCredentialsProvider() {
        // 1) yml에 키가 있으면 사용
        if (!accessKeyId.isBlank() && !secretAccessKey.isBlank()) {
            return StaticCredentialsProvider.create(
                    AwsBasicCredentials.create(accessKeyId, secretAccessKey)
            );
        }
        // 2) 없으면 표준 체인(AWS_* 환경변수, ~/.aws/credentials, EC2 Role 등)
        return DefaultCredentialsProvider.create();
    }

    @Bean
    public S3Client s3(Region region, AwsCredentialsProvider provider) {
        return S3Client.builder()
                .region(region)
                .credentialsProvider(provider)
                .build();
    }

    @Bean
    public S3Presigner s3Presigner(Region region, AwsCredentialsProvider provider) {
        return S3Presigner.builder()
                .region(region)
                .credentialsProvider(provider)
                .build();
    }
}
