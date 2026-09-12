package com.ecotour.domains.impact;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;

public final class ImpactApi {

    private ImpactApi() {
    }

    public record WriteRequest(
            @NotNull UUID participationId,
            @NotBlank @Size(max = 64) String impactType,
            BigDecimal value,
            @Size(max = 32) String unit,
            String evidenceRef,
            Map<String, Object> metadata
    ) {
    }

    public record Response(
            UUID id,
            UUID participationId,
            String impactType,
            BigDecimal value,
            String unit,
            String evidenceRef,
            Map<String, Object> metadata,
            Instant createdAt
    ) {
        static Response from(Impact impact) {
            return new Response(
                    impact.getId(),
                    impact.getParticipation().getId(),
                    impact.getImpactType(),
                    impact.getValue(),
                    impact.getUnit(),
                    impact.getEvidenceRef(),
                    impact.getMetadata(),
                    impact.getCreatedAt()
            );
        }
    }
}
