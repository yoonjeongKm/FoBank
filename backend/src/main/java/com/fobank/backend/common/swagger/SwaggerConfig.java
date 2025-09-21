//package com.fobank.backend.common.swagger;
//
//import io.swagger.v3.oas.models.info.Info;
//import io.swagger.v3.oas.models.info.License;
//import io.swagger.v3.oas.models.OpenAPI;
//import org.springframework.context.annotation.Bean;
//import org.springframework.context.annotation.Configuration;
//
//@Configuration
//public class SwaggerConfig {
//
//    @Bean
//    public OpenAPI baseOpenAPI() {
//        return new OpenAPI().info(
//                new Info()
//                        .title("FoBank API")
//                        .description("한국 거주 외국인을 위한 멀티뱅킹/간편이체 API")
//                        .version("v1.0.0")
//                        .license(new License().name("Apache 2.0"))
//        );
//    }
//}
package com.fobank.backend.common.swagger;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.info.License;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import io.swagger.v3.oas.models.Components;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI baseOpenAPI() {
        // 스키마 이름 정의
        final String securitySchemeName = "bearerAuth";

        return new OpenAPI()
                .info(new Info()
                        .title("FoBank API")
                        .description("한국 거주 외국인을 위한 멀티뱅킹/간편이체 API")
                        .version("v1.0.0")
                        .license(new License().name("Apache 2.0")))
                // JWT 보안 스키마 등록
                .addSecurityItem(new SecurityRequirement().addList(securitySchemeName))
                .components(new Components()
                        .addSecuritySchemes(securitySchemeName,
                                new SecurityScheme()
                                        .name(securitySchemeName)
                                        .type(SecurityScheme.Type.HTTP)
                                        .scheme("bearer")
                                        .bearerFormat("JWT")
                        )
                );
    }
}
