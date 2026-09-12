package com.ecotour.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "ecotour.security.google")
public record GoogleProperties(String clientId) {
}
