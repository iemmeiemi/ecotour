package com.ecotour.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.time.Duration;

@ConfigurationProperties(prefix = "ecotour.security.jwt")
public record JwtProperties(
        String issuer,
        String secret,
        Duration ttl
) {
}
