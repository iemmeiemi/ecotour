package com.ecotour.domains.community;

import com.ecotour.shared.domain.PublishStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public final class CommunityApi {

    private CommunityApi() {
    }

    public record WriteRequest(
            @NotBlank @Size(max = 200) String name,
            @NotBlank @Size(max = 160) String slug,
            String description,
            @NotNull PublishStatus status
    ) {
    }

    public record Response(
            UUID id,
            String name,
            String slug,
            String description,
            PublishStatus status,
            Instant createdAt,
            Instant updatedAt
    ) {
        static Response from(Community community) {
            return new Response(
                    community.getId(),
                    community.getName(),
                    community.getSlug(),
                    community.getDescription(),
                    community.getStatus(),
                    community.getCreatedAt(),
                    community.getUpdatedAt()
            );
        }
    }
}
