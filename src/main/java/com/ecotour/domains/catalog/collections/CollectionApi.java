package com.ecotour.domains.catalog.collections;

import com.ecotour.domains.catalog.missions.Mission;

import com.ecotour.shared.domain.PublishStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.UUID;

public final class CollectionApi {

    private CollectionApi() {
    }

    public record WriteRequest(
            @NotBlank @Size(max = 200) String name,
            @NotBlank @Size(max = 160) String slug,
            String description,
            @NotNull PublishStatus status
    ) {
    }

    public record LinkRequest(
            @NotNull UUID missionId,
            Integer sortOrder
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
        static Response from(Collection collection) {
            return new Response(
                    collection.getId(),
                    collection.getName(),
                    collection.getSlug(),
                    collection.getDescription(),
                    collection.getStatus(),
                    collection.getCreatedAt(),
                    collection.getUpdatedAt()
            );
        }
    }

    public record MissionLinkResponse(
            UUID collectionId,
            UUID missionId,
            Integer sortOrder,
            String missionTitle,
            String missionSlug,
            PublishStatus missionStatus
    ) {
        static MissionLinkResponse from(CollectionMission link) {
            Mission mission = link.getMission();
            return new MissionLinkResponse(
                    link.getCollection().getId(),
                    mission.getId(),
                    link.getSortOrder(),
                    mission.getTitle(),
                    mission.getSlug(),
                    mission.getStatus()
            );
        }
    }
}
