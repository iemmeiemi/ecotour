package com.ecotour.domains.catalog.schedules;

import com.ecotour.domains.catalog.experiences.Experience;
import com.ecotour.domains.catalog.experiences.ExperienceRepository;

import com.ecotour.domains.booking.BookingRepository;
import com.ecotour.shared.api.CatalogVisibility;
import com.ecotour.shared.api.ResourceConflictException;
import com.ecotour.shared.api.ResourceNotFoundException;
import com.ecotour.shared.domain.PublishStatus;
import org.hibernate.Hibernate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class ScheduleOccurrenceService {

    private final ScheduleOccurrenceRepository occurrences;
    private final ExperienceRepository experiences;
    private final BookingRepository bookings;

    public ScheduleOccurrenceService(
            ScheduleOccurrenceRepository occurrences,
            ExperienceRepository experiences,
            BookingRepository bookings
    ) {
        this.occurrences = occurrences;
        this.experiences = experiences;
        this.bookings = bookings;
    }

    @Transactional(readOnly = true)
    public List<ScheduleOccurrence> list(UUID experienceId) {
        List<ScheduleOccurrence> items;
        if (experienceId != null) {
            Experience experience = experiences.findById(experienceId)
                    .orElseThrow(() -> new ResourceNotFoundException("Experience"));
            CatalogVisibility.assertReadable(experience.getStatus(), "Experience");
            items = occurrences.findByExperienceId(experienceId);
        } else {
            items = occurrences.findAll();
        }
        if (!CatalogVisibility.includeUnpublished()) {
            items = items.stream()
                    .filter(item -> item.getExperience().getStatus() == PublishStatus.PUBLISHED)
                    .toList();
        }
        items.forEach(this::initialize);
        return items;
    }

    @Transactional(readOnly = true)
    public ScheduleOccurrence get(UUID id) {
        ScheduleOccurrence occurrence = occurrences.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Schedule occurrence"));
        CatalogVisibility.assertReadable(occurrence.getExperience().getStatus(), "Schedule occurrence");
        initialize(occurrence);
        return occurrence;
    }

    @Transactional
    public void delete(UUID id) {
        ScheduleOccurrence occurrence = occurrences.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Schedule occurrence"));
        if (bookings.existsByOccurrence_Id(id)) {
            throw new ResourceConflictException("Schedule occurrence still has bookings");
        }
        occurrences.delete(occurrence);
    }

    private void initialize(ScheduleOccurrence occurrence) {
        Hibernate.initialize(occurrence.getExperience());
        if (occurrence.getAvailabilityRule() != null) {
            Hibernate.initialize(occurrence.getAvailabilityRule());
        }
    }
}
