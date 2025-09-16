package com.fobank.backend.common.swagger;

import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.OpenAPI;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI baseOpenAPI() {
        return new OpenAPI().info(
                new Info()
                        .title("FoBank API")
                        .description("한국 거주 외국인을 위한 멀티뱅킹/간편이체 API")
                        .version("v1.0.0")
                        .license(new License().name("Apache 2.0"))
        );
    }
}
