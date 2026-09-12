package com.ecotour.domains.identity;

public record AuthResponse(
        String accessToken,
        String tokenType,
        UserResponse user
) {
    static AuthResponse bearer(String accessToken, User user) {
        return new AuthResponse(accessToken, "Bearer", UserResponse.from(user));
    }
}
