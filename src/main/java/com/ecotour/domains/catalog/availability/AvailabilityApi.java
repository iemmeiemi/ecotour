package com.ecotour.domains.catalog.availability;

import jakarta.validation.constraints.NotNull;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.util.List;
import java.util.UUID;

public final class AvailabilityApi {

    private AvailabilityApi() {
    }

    public record RuleWriteRequest(
            @NotNull UUID experienceId,
            @NotNull AvailabilityMode mode,
            LocalDate startDate,
            LocalDate endDate,
            List<DayOfWeek> weekdays,
            List<LocalDate> specificDates,
            @NotNull AvailabilityStatus status
    ) {
    }

    public record SlotWriteRequest(
            @NotNull LocalTime startTime,
            @NotNull LocalTime endTime,
            @NotNull AvailabilityStatus status
    ) {
    }

    public record RuleResponse(
            UUID id,
            UUID experienceId,
            AvailabilityMode mode,
            LocalDate startDate,
            LocalDate endDate,
            List<DayOfWeek> weekdays,
            List<LocalDate> specificDates,
            AvailabilityStatus status,
            Instant createdAt,
            Instant updatedAt
    ) {
        static RuleResponse from(AvailabilityRule rule) {
            return new RuleResponse(
                    rule.getId(),
                    rule.getExperience().getId(),
                    rule.getMode(),
                    rule.getStartDate(),
                    rule.getEndDate(),
                    rule.getWeekdays(),
                    rule.getSpecificDates(),
                    rule.getStatus(),
                    rule.getCreatedAt(),
                    rule.getUpdatedAt()
            );
        }
    }

    public record SlotResponse(
            UUID id,
            UUID availabilityRuleId,
            LocalTime startTime,
            LocalTime endTime,
            AvailabilityStatus status,
            Instant createdAt,
            Instant updatedAt
    ) {
        static SlotResponse from(AvailabilitySlot slot) {
            return new SlotResponse(
                    slot.getId(),
                    slot.getRule().getId(),
                    slot.getStartTime(),
                    slot.getEndTime(),
                    slot.getStatus(),
                    slot.getCreatedAt(),
                    slot.getUpdatedAt()
            );
        }
    }
}
