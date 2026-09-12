package com.ecotour.shared.api;

import com.ecotour.shared.domain.PublishStatus;

public final class CatalogVisibility {

    private CatalogVisibility() {
    }

    public static boolean includeUnpublished() {
        return CurrentAccess.isAuthenticated();
    }

    public static void assertReadable(PublishStatus status, String resource) {
        if (!includeUnpublished() && status != PublishStatus.PUBLISHED) {
            throw new ResourceNotFoundException(resource);
        }
    }
}
