package com.ecotour.domains.catalog.experiences;

import com.ecotour.shared.domain.PublishStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

public final class ExperienceApi {

    private ExperienceApi() {
    }

    public record WriteRequest(
            @NotNull UUID missionId,
            @NotNull UUID hostId,
            @NotBlank @Size(max = 200) String title,
            String description,
            @NotNull @DecimalMin("0.00") BigDecimal price,
            @NotBlank @Size(min = 3, max = 3) String currency,
            @Min(1) int defaultSlotCapacity,
            @NotNull PublishStatus status
    ) {
    }

    public record Response(
            UUID id,
            UUID missionId,
            UUID hostId,
            String title,
            String description,
            BigDecimal price,
            String currency,
            int defaultSlotCapacity,
            PublishStatus status,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static Response from(Experience experience) {
            return new Response(
                    experience.getId(),
                    experience.getMission().getId(),
                    experience.getHost().getId(),
                    experience.getTitle(),
                    experience.getDescription(),
                    experience.getPrice(),
                    experience.getCurrency(),
                    experience.getDefaultSlotCapacity(),
                    experience.getStatus(),
                    experience.getCreatedAt(),
                    experience.getUpdatedAt()
            );
        }
    }
}
