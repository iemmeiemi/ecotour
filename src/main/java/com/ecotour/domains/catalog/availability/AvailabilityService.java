package com.ecotour.domains.catalog.availability;

import com.ecotour.domains.catalog.experiences.Experience;
import com.ecotour.domains.catalog.experiences.ExperienceRepository;
import com.ecotour.domains.catalog.schedules.ScheduleOccurrence;
import com.ecotour.domains.catalog.schedules.ScheduleOccurrenceRepository;

import com.ecotour.domains.booking.BookingRepository;
import com.ecotour.shared.api.CatalogVisibility;
import com.ecotour.shared.api.ResourceConflictException;
import com.ecotour.shared.api.ResourceNotFoundException;
import com.ecotour.shared.domain.PublishStatus;
import org.hibernate.Hibernate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Service
public class AvailabilityService {

    private final AvailabilityRuleRepository rules;
    private final AvailabilitySlotRepository slots;
    private final ScheduleOccurrenceRepository occurrences;
    private final ExperienceRepository experiences;
    private final BookingRepository bookings;
    private final AvailabilityGenerationService generation;

    public AvailabilityService(
            AvailabilityRuleRepository rules,
            AvailabilitySlotRepository slots,
            ScheduleOccurrenceRepository occurrences,
            ExperienceRepository experiences,
            BookingRepository bookings,
            AvailabilityGenerationService generation
    ) {
        this.rules = rules;
        this.slots = slots;
        this.occurrences = occurrences;
        this.experiences = experiences;
        this.bookings = bookings;
        this.generation = generation;
    }

    @Transactional(readOnly = true)
    public List<AvailabilityRule> listRules(UUID experienceId) {
        List<AvailabilityRule> items;
        if (experienceId != null) {
            Experience experience = experiences.findById(experienceId)
                    .orElseThrow(() -> new ResourceNotFoundException("Experience"));
            CatalogVisibility.assertReadable(experience.getStatus(), "Experience");
            items = rules.findByExperienceId(experienceId);
        } else {
            items = rules.findAll();
        }
        if (!CatalogVisibility.includeUnpublished()) {
            items = items.stream()
                    .filter(rule -> rule.getExperience().getStatus() == PublishStatus.PUBLISHED)
                    .toList();
        }
        items.forEach(rule -> Hibernate.initialize(rule.getExperience()));
        return items;
    }

    @Transactional(readOnly = true)
    public AvailabilityRule getRule(UUID id) {
        AvailabilityRule rule = rules.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Availability rule"));
        CatalogVisibility.assertReadable(rule.getExperience().getStatus(), "Availability rule");
        Hibernate.initialize(rule.getExperience());
        return rule;
    }

    @Transactional
    public AvailabilityRule createRule(AvailabilityApi.RuleWriteRequest request) {
        Experience experience = experiences.findById(request.experienceId())
                .orElseThrow(() -> new ResourceNotFoundException("Experience"));
        AvailabilityRule rule = rules.save(new AvailabilityRule(
                experience,
                request.mode(),
                request.startDate(),
                request.endDate(),
                request.weekdays(),
                request.specificDates(),
                request.status()
        ));
        generation.generate(rule.getId());
        return rule;
    }

    @Transactional
    public AvailabilityRule updateRule(UUID id, AvailabilityApi.RuleWriteRequest request) {
        AvailabilityRule rule = rules.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Availability rule"));
        if (!rule.getExperience().getId().equals(request.experienceId())) {
            throw new ResourceConflictException("Availability rule cannot move to another experience");
        }
        rule.update(
                request.mode(),
                request.startDate(),
                request.endDate(),
                request.weekdays(),
                request.specificDates(),
                request.status()
        );
        generation.generate(rule.getId());
        return rule;
    }

    @Transactional
    public void deleteRule(UUID id) {
        AvailabilityRule rule = rules.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Availability rule"));
        for (ScheduleOccurrence occurrence : occurrences.findByAvailabilityRule_Id(id)) {
            if (bookings.existsConfirmedByOccurrenceId(occurrence.getId())) {
                throw new ResourceConflictException("Availability rule has booked occurrences");
            }
        }
        occurrences.findByAvailabilityRule_Id(id).forEach(occurrences::delete);
        slots.findByRule_Id(id).forEach(slots::delete);
        rules.delete(rule);
    }

    @Transactional(readOnly = true)
    public List<AvailabilitySlot> listSlots(UUID ruleId) {
        getRule(ruleId);
        List<AvailabilitySlot> items = slots.findByRule_Id(ruleId);
        items.forEach(slot -> Hibernate.initialize(slot.getRule()));
        return items;
    }

    @Transactional
    public AvailabilitySlot createSlot(UUID ruleId, AvailabilityApi.SlotWriteRequest request) {
        AvailabilityRule rule = rules.findById(ruleId)
                .orElseThrow(() -> new ResourceNotFoundException("Availability rule"));
        assertWindow(request.startTime(), request.endTime());
        AvailabilitySlot slot = slots.save(new AvailabilitySlot(
                rule,
                request.startTime(),
                request.endTime(),
                request.status()
        ));
        generation.generate(ruleId);
        Hibernate.initialize(slot.getRule());
        return slot;
    }

    @Transactional
    public AvailabilitySlot updateSlot(UUID ruleId, UUID slotId, AvailabilityApi.SlotWriteRequest request) {
        AvailabilitySlot slot = slots.findById(slotId)
                .orElseThrow(() -> new ResourceNotFoundException("Availability slot"));
        if (!slot.getRule().getId().equals(ruleId)) {
            throw new ResourceNotFoundException("Availability slot");
        }
        assertWindow(request.startTime(), request.endTime());
        slot.update(request.startTime(), request.endTime(), request.status());
        generation.generate(ruleId);
        Hibernate.initialize(slot.getRule());
        return slot;
    }

    @Transactional
    public void deleteSlot(UUID ruleId, UUID slotId) {
        AvailabilitySlot slot = slots.findById(slotId)
                .orElseThrow(() -> new ResourceNotFoundException("Availability slot"));
        if (!slot.getRule().getId().equals(ruleId)) {
            throw new ResourceNotFoundException("Availability slot");
        }
        slots.delete(slot);
        generation.generate(ruleId);
    }

    @Transactional
    public List<ScheduleOccurrence> generate(UUID ruleId, LocalDate horizonEnd) {
        getRule(ruleId);
        List<ScheduleOccurrence> created = generation.generate(ruleId, horizonEnd);
        created.forEach(occurrence -> {
            Hibernate.initialize(occurrence.getExperience());
            if (occurrence.getAvailabilityRule() != null) {
                Hibernate.initialize(occurrence.getAvailabilityRule());
            }
        });
        return created;
    }

    private static void assertWindow(java.time.LocalTime start, java.time.LocalTime end) {
        if (!end.isAfter(start)) {
            throw new IllegalArgumentException("endTime must be after startTime");
        }
    }
}
