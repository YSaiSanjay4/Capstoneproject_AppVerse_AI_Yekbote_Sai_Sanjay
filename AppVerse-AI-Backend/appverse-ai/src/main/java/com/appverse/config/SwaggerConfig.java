package com.appverse.config;

import io.swagger.v3.oas.models.Components;
import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;
import io.swagger.v3.oas.models.security.SecurityRequirement;
import io.swagger.v3.oas.models.security.SecurityScheme;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class SwaggerConfig {

    @Bean
    public OpenAPI appverseOpenAPI() {
        return new OpenAPI()
                // 1. Your custom API branding
                .info(new Info()
                        .title("AppVerse AI Marketplace API")
                        .version("1.0")
                        .description("Interactive API documentation for the AppVerse Capstone Project"))
                
                // 2. The global security requirement
                .addSecurityItem(new SecurityRequirement().addList("Bearer Authentication"))
                
                // 3. The definition of the security scheme
                .components(new Components().addSecuritySchemes("Bearer Authentication",
                        new SecurityScheme()
                                .name("Bearer Authentication")
                                .type(SecurityScheme.Type.HTTP)
                                .scheme("bearer")
                                .bearerFormat("JWT")));
    }
}
