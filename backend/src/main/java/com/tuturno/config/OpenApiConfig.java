package com.tuturno.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Info;

@Configuration
public class OpenApiConfig {

    @Bean
    public OpenAPI tuTurnoOpenApi() {
        return new OpenAPI().info(new Info()
                .title("TuTurno API")
                .description("API de reservas para pequeños comercios")
                .version("0.1.0"));
    }
}