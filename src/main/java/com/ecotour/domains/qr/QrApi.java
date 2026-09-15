package com.ecotour.domains.qr;

import com.ecotour.domains.catalog.missions.Mission;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;
import java.util.List;
import java.util.UUID;

public final class QrApi {

    private QrApi() {
    }

    public record AdminCreateRequest(
            @NotEmpty List<UUID> missionIds,
            @NotNull QrType type,
            Integer scanLimit,
            Instant expiresAt
    ) {
    }

    public record HostCreateRequest(
            @NotNull QrType type,
            Integer scanLimit,
            Instant expiresAt
    ) {
    }

    public record StatusRequest(@NotNull QrStatus status) {
    }

    @JsonIgnoreProperties(ignoreUnknown = true)
    public record ScanRequest(
            @NotBlank String token,
            UUID missionId,
            @Size(max = 64) String idempotencyKey,
            UUID bookingId
    ) {
    }

    public record CompletionRequest(@NotNull UUID verificationId) { }

    public record MissionSummary(UUID id, String title, String slug) {
        static MissionSummary from(Mission mission) {
            return new MissionSummary(mission.getId(), mission.getTitle(), mission.getSlug());
        }
    }

    public record Response(
            UUID id,
            String publicToken,
            String payloadUrl,
            QrType type,
            QrStatus status,
            Integer scanLimit,
            int scanCount,
            Instant expiresAt,
            QrSource source,
            UUID createdById,
            UUID experienceId,
            List<MissionSummary> missions,
            Instant createdAt,
            Instant updatedAt
    ) {
    }

    public record ScanResponse(
            QrScanResult result,
            UUID qrCodeId,
            List<MissionSummary> missions,
            UUID verificationId,
            UUID participationId,
            String participationStatus,
            boolean verificationRecorded,
            boolean completionChanged,
            String message
    ) {
        static ScanResponse invalid() {
            return new ScanResponse(
                    QrScanResult.INVALID,
                    null,
                    List.of(),
                    null,
                    null,
                    null,
                    false,
                    false,
                    "QR is invalid, unknown, or malformed."
            );
        }
    }
}
