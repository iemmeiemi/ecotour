package com.ecotour.domains.catalog.experiences;

public class HostRequiredException extends RuntimeException {

    public HostRequiredException() {
        super("Experience host must have the HOST role");
    }
}
