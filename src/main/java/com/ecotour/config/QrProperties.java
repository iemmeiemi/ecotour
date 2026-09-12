package com.ecotour.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

@ConfigurationProperties(prefix = "ecotour.qr")
public record QrProperties(String publicBaseUrl) {
    public QrProperties {
        if (publicBaseUrl == null || publicBaseUrl.isBlank()) {
            publicBaseUrl = "http://localhost:3000";
        }
    }
}
