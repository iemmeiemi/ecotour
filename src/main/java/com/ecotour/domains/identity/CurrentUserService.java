package com.ecotour.domains.identity;

import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class CurrentUserService {

    private final UserRepository users;

    public CurrentUserService(UserRepository users) {
        this.users = users;
    }

    public User require(Jwt jwt) {
        return users.findById(UUID.fromString(jwt.getSubject()))
                .orElseThrow(UserNotFoundException::new);
    }

    public User optional(Jwt jwt) {
        if (jwt == null || jwt.getSubject() == null) {
            return null;
        }
        try {
            return users.findById(UUID.fromString(jwt.getSubject())).orElse(null);
        } catch (IllegalArgumentException ex) {
            return null;
        }
    }
}
