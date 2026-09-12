package com.ecotour.domains.identity;

public class PasswordLoginNotAvailableException extends RuntimeException {

    public PasswordLoginNotAvailableException() {
        super("This account uses Google sign-in");
    }
}
