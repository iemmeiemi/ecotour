package com.ecotour.domains.catalog.availability;

import com.ecotour.domains.catalog.experiences.Experience;
import com.ecotour.domains.catalog.schedules.OccurrenceStatus;
import com.ecotour.domains.catalog.schedules.ScheduleOccurrence;
import com.ecotour.domains.catalog.schedules.ScheduleOccurrenceRepository;

import com.ecotour.domains.booking.BookingRepository;
import com.ecotour.shared.api.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

@Service
public class AvailabilityGenerationService {

    static final ZoneId EXPERIENCE_ZONE = ZoneId.of("Asia/Ho_Chi_Minh");
    static final int DEFAULT_HORIZON_DAYS = 28;

    private final AvailabilityRuleRepository rules;
    private final AvailabilitySlotRepository slots;
    private final ScheduleOccurrenceRepository occurrences;
    private final BookingRepository bookings;

    public AvailabilityGenerationService(
            AvailabilityRuleRepository rules,
            AvailabilitySlotRepository slots,
            ScheduleOccurrenceRepository occurrences,
            BookingRepository bookings
    ) {
        this.rules = rules;
        this.slots = slots;
        this.occurrences = occurrences;
        this.bookings = bookings;
    }

    @Transactional
    public List<ScheduleOccurrence> generate(UUID ruleId) {
        return generate(ruleId, null);
    }

    @Transactional
    public List<ScheduleOccurrence> generate(UUID ruleId, LocalDate horizonEnd) {
        AvailabilityRule rule = rules.findById(ruleId)
                .orElseThrow(() -> new ResourceNotFoundException("Availability rule"));
        if (rule.getStatus() != AvailabilityStatus.ACTIVE) {
            return List.of();
        }
        List<AvailabilitySlot> templates = slots.findByRule_Id(ruleId).stream()
                .filter(slot -> slot.getStatus() == AvailabilityStatus.ACTIVE)
                .toList();
        if (templates.isEmpty()) {
            return List.of();
        }

        List<LocalDate> dates = datesFor(rule, horizonEnd);
        Experience experience = rule.getExperience();
        int capacity = experience.getDefaultSlotCapacity();

        Instant windowStart = dates.isEmpty()
                ? Instant.EPOCH
                : dates.getFirst().atStartOfDay(EXPERIENCE_ZONE).toInstant();
        Instant windowEnd = dates.isEmpty()
                ? Instant.EPOCH
                : dates.getLast().plusDays(1).atStartOfDay(EXPERIENCE_ZONE).toInstant();

        for (ScheduleOccurrence existing : occurrences.findByAvailabilityRule_Id(ruleId)) {
            if (existing.getStartsAt().isBefore(windowStart) || !existing.getStartsAt().isBefore(windowEnd)) {
                continue;
            }
            if (bookings.existsConfirmedByOccurrenceId(existing.getId())) {
                continue;
            }
            occurrences.delete(existing);
        }
        occurrences.flush();

        List<ScheduleOccurrence> created = new ArrayList<>();
        for (LocalDate date : dates) {
            for (AvailabilitySlot template : templates) {
                Instant startsAt = atZone(date, template.getStartTime());
                Instant endsAt = atZone(date, template.getEndTime());
                if (occurrences.existsByExperienceIdAndStartsAt(experience.getId(), startsAt)) {
                    continue;
                }
                created.add(occurrences.save(new ScheduleOccurrence(
                        experience,
                        rule,
                        startsAt,
                        endsAt,
                        capacity,
                        OccurrenceStatus.AVAILABLE
                )));
            }
        }
        return created;
    }

    public static Instant atZone(LocalDate date, LocalTime time) {
        return date.atTime(time).atZone(EXPERIENCE_ZONE).toInstant();
    }

    private static List<LocalDate> datesFor(AvailabilityRule rule, LocalDate horizonEnd) {
        if (rule.getMode() == AvailabilityMode.SPECIFIC_DATES) {
            return rule.getSpecificDates().stream().sorted().toList();
        }
        LocalDate start = rule.getStartDate() != null ? rule.getStartDate() : LocalDate.now(EXPERIENCE_ZONE);
        LocalDate end = rule.getEndDate();
        LocalDate horizon = horizonEnd != null
                ? horizonEnd
                : start.plusDays(DEFAULT_HORIZON_DAYS);
        if (end == null || end.isAfter(horizon)) {
            end = horizon;
        }
        if (end.isBefore(start)) {
            throw new IllegalArgumentException("endDate must be on or after startDate");
        }
        Set<DayOfWeek> weekdays = new HashSet<>(rule.getWeekdays());
        if (weekdays.isEmpty()) {
            return List.of();
        }
        List<LocalDate> dates = new ArrayList<>();
        for (LocalDate date = start; !date.isAfter(end); date = date.plusDays(1)) {
            if (weekdays.contains(date.getDayOfWeek())) {
                dates.add(date);
            }
        }
        return dates;
    }
}
