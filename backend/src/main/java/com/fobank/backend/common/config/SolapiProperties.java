package com.fobank.backend.common.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;

@Getter
@Setter
@ConfigurationProperties(prefix = "solapi")
public class SolapiProperties {
    private String apiKey;
    private String apiSecret;
    private String from;
}
