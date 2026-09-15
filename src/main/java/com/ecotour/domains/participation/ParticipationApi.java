package com.ecotour.domains.participation;

import jakarta.validation.constraints.NotNull;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

public final class ParticipationApi {

    private ParticipationApi() {
    }

    public record CreateRequest(
            @NotNull UUID missionId,
            UUID bookingId
    ) {
    }

    public record CompleteRequest(
            @NotNull VerificationType verificationType,
            String evidenceRef
    ) {
    }

    public record Response(
            UUID id,
            UUID userId,
            UUID missionId,
            UUID bookingId,
            ParticipationType participationType,
            ParticipationStatus status,
            Instant startedAt,
            Instant completedAt,
            Instant createdAt,
            Instant updatedAt
    ) {
        public static Response from(MissionParticipation participation) {
            return new Response(
                    participation.getId(),
                    participation.getUser().getId(),
                    participation.getMission().getId(),
                    participation.getBooking() == null ? null : participation.getBooking().getId(),
                    participation.getParticipationType(),
                    participation.getStatus(),
                    participation.getStartedAt(),
                    participation.getCompletedAt(),
                    participation.getCreatedAt(),
                    participation.getUpdatedAt()
            );
        }
    }

    public record VerificationResponse(
            UUID id,
            UUID participationId,
            VerificationType verificationType,
            VerificationStatus status,
            UUID verifiedById,
            String evidenceRef,
            Map<String, Object> metadata,
            Instant verifiedAt,
            Instant createdAt
    ) {
        static VerificationResponse from(MissionVerification verification) {
            return new VerificationResponse(
                    verification.getId(),
                    verification.getParticipation().getId(),
                    verification.getVerificationType(),
                    verification.getStatus(),
                    verification.getVerifiedBy() == null ? null : verification.getVerifiedBy().getId(),
                    verification.getEvidenceRef(),
                    verification.getMetadata(),
                    verification.getVerifiedAt(),
                    verification.getCreatedAt()
            );
        }
    }
}
