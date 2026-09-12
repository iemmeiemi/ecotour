package com.ecotour.domains.catalog.missions;

import com.ecotour.shared.domain.PublishStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public final class MissionApi {

    private MissionApi() {
    }

    public record WriteRequest(
            @NotNull UUID communityId,
            @NotBlank @Size(max = 200) String title,
            @NotBlank @Size(max = 160) String slug,
            String description,
            @NotNull PublishStatus status
    ) {
    }

    public record Response(
            UUID id,
            UUID communityId,
            String title,
            String slug,
            String description,
            PublishStatus status,
            Instant createdAt,
            Instant updatedAt
    ) {
        static Response from(Mission mission) {
            return new Response(
                    mission.getId(),
                    mission.getCommunity().getId(),
                    mission.getTitle(),
                    mission.getSlug(),
                    mission.getDescription(),
                    mission.getStatus(),
                    mission.getCreatedAt(),
                    mission.getUpdatedAt()
            );
        }
    }
}
