package com.fobank.backend.common.config;

import com.solapi.sdk.SolapiClient;
import com.solapi.sdk.message.service.DefaultMessageService;
import org.springframework.boot.context.properties.EnableConfigurationProperties;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
@EnableConfigurationProperties(SolapiProperties.class)
public class SolapiConfig {

    @Bean
    public DefaultMessageService defaultMessageService(SolapiProperties solapiProperties) {
        return SolapiClient.INSTANCE.createInstance(
                solapiProperties.getApiKey(),
                solapiProperties.getApiSecret()
        );
    }
}
