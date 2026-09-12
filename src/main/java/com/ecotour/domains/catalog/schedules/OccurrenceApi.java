package com.ecotour.domains.catalog.schedules;

import java.time.Instant;
import java.util.UUID;

public final class OccurrenceApi {

    private OccurrenceApi() {
    }

    public record Response(
            UUID id,
            UUID experienceId,
            UUID availabilityRuleId,
            Instant startsAt,
            Instant endsAt,
            int capacity,
            OccurrenceStatus status,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static Response from(ScheduleOccurrence occurrence) {
            return new Response(
                    occurrence.getId(),
                    occurrence.getExperience().getId(),
                    occurrence.getAvailabilityRule() == null ? null : occurrence.getAvailabilityRule().getId(),
                    occurrence.getStartsAt(),
                    occurrence.getEndsAt(),
                    occurrence.getCapacity(),
                    occurrence.getStatus(),
                    occurrence.getCreatedAt(),
                    occurrence.getUpdatedAt()
            );
        }
    }
}
