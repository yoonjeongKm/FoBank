package com.fobank.backend.common.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.stereotype.Component;
import org.springframework.web.reactive.function.client.WebClient;

/**
 * SSAFY OpenAPI 설정 클래스
 * application.yml에 정의된 openapi.ssafy.* 값을 매핑합니다.
 */
@Getter
@Setter
@Component
@ConfigurationProperties(prefix = "openapi.ssafy")
public class SsafyOpenApiConfig {

    /** SSAFY OpenAPI Base URL */
    private String baseUrl;

    /** SSAFY OpenAPI API Key */
    private String apiKey;

    /**
     * WebClient Bean 생성
     * SSAFY OpenAPI 호출 시 재사용
     */
    @Bean
    public WebClient ssafyWebClient() {
        return WebClient.builder()
                .baseUrl(baseUrl)
                .build();
    }
}
