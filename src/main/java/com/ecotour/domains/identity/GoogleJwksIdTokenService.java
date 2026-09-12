package com.ecotour.domains.identity;

import com.ecotour.config.GoogleProperties;
import org.springframework.security.oauth2.core.DelegatingOAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2Error;
import org.springframework.security.oauth2.core.OAuth2TokenValidator;
import org.springframework.security.oauth2.core.OAuth2TokenValidatorResult;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.security.oauth2.jwt.JwtValidators;
import org.springframework.security.oauth2.jwt.NimbusJwtDecoder;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

import java.util.Set;

@Service
class GoogleJwksIdTokenService implements GoogleIdTokenService {

    private static final String GOOGLE_JWK_SET = "https://www.googleapis.com/oauth2/v3/certs";
    private static final Set<String> GOOGLE_ISSUERS = Set.of(
            "https://accounts.google.com",
            "accounts.google.com"
    );

    private final JwtDecoder decoder;

    GoogleJwksIdTokenService(GoogleProperties properties) {
        NimbusJwtDecoder nimbus = NimbusJwtDecoder.withJwkSetUri(GOOGLE_JWK_SET).build();
        OAuth2TokenValidator<Jwt> timestamps = JwtValidators.createDefault();
        OAuth2TokenValidator<Jwt> issuer = jwt -> {
            String iss = jwt.getIssuer() == null ? "" : jwt.getIssuer().toString();
            if (GOOGLE_ISSUERS.contains(iss)) {
                return OAuth2TokenValidatorResult.success();
            }
            return OAuth2TokenValidatorResult.failure(
                    new OAuth2Error("invalid_token", "Invalid Google token issuer", null)
            );
        };
        OAuth2TokenValidator<Jwt> audience = jwt -> {
            if (jwt.getAudience() != null && jwt.getAudience().contains(properties.clientId())) {
                return OAuth2TokenValidatorResult.success();
            }
            return OAuth2TokenValidatorResult.failure(
                    new OAuth2Error("invalid_token", "Invalid Google token audience", null)
            );
        };
        nimbus.setJwtValidator(new DelegatingOAuth2TokenValidator<>(timestamps, issuer, audience));
        this.decoder = nimbus;
    }

    @Override
    public GoogleProfile verify(String idToken) {
        try {
            Jwt jwt = decoder.decode(idToken);
            if (!emailVerified(jwt)) {
                throw new InvalidGoogleTokenException("Google email is not verified");
            }
            String email = jwt.getClaimAsString("email");
            if (!StringUtils.hasText(email)) {
                throw new InvalidGoogleTokenException("Google token is missing email");
            }
            String name = jwt.getClaimAsString("name");
            return new GoogleProfile(jwt.getSubject(), email.trim().toLowerCase(), name);
        } catch (JwtException ex) {
            throw new InvalidGoogleTokenException("Invalid Google ID token", ex);
        }
    }

    private static boolean emailVerified(Jwt jwt) {
        Object claim = jwt.getClaims().get("email_verified");
        if (claim == null) {
            return true;
        }
        if (claim instanceof Boolean verified) {
            return verified;
        }
        return "true".equalsIgnoreCase(String.valueOf(claim));
    }
}
