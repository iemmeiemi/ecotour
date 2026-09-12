package com.ecotour.shared.api;

public class DuplicateSlugException extends RuntimeException {

    public DuplicateSlugException() {
        super("Slug is already in use");
    }
}
