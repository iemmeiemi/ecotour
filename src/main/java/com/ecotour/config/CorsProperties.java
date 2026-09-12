package com.ecotour.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.util.List;

@ConfigurationProperties(prefix = "ecotour.security.cors")
public record CorsProperties(List<String> allowedOrigins) {
}
