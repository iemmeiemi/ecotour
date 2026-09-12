package com.ecotour.domains.catalog.experiences;

import com.ecotour.domains.catalog.availability.AvailabilityRuleRepository;
import com.ecotour.domains.catalog.missions.Mission;
import com.ecotour.domains.catalog.missions.MissionRepository;
import com.ecotour.domains.catalog.schedules.ScheduleOccurrenceRepository;

import com.ecotour.domains.identity.User;
import com.ecotour.domains.identity.UserRepository;
import com.ecotour.domains.identity.UserRole;
import com.ecotour.shared.api.CatalogVisibility;
import com.ecotour.shared.api.ResourceConflictException;
import com.ecotour.shared.api.ResourceNotFoundException;
import com.ecotour.shared.domain.PublishStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.UUID;

@Service
public class ExperienceService {

    private final ExperienceRepository experiences;
    private final ScheduleOccurrenceRepository occurrences;
    private final AvailabilityRuleRepository rules;
    private final MissionRepository missions;
    private final UserRepository users;

    public ExperienceService(
            ExperienceRepository experiences,
            ScheduleOccurrenceRepository occurrences,
            AvailabilityRuleRepository rules,
            MissionRepository missions,
            UserRepository users
    ) {
        this.experiences = experiences;
        this.occurrences = occurrences;
        this.rules = rules;
        this.missions = missions;
        this.users = users;
    }

    @Transactional(readOnly = true)
    public List<Experience> list(UUID missionId) {
        List<Experience> items;
        if (missionId != null) {
            Mission mission = missions.findById(missionId)
                    .orElseThrow(() -> new ResourceNotFoundException("Mission"));
            CatalogVisibility.assertReadable(mission.getStatus(), "Mission");
            items = experiences.findByMissionId(missionId);
        } else if (CatalogVisibility.includeUnpublished()) {
            items = experiences.findAll();
        } else {
            items = experiences.findByStatus(PublishStatus.PUBLISHED);
        }
        if (!CatalogVisibility.includeUnpublished()) {
            return items.stream().filter(item -> item.getStatus() == PublishStatus.PUBLISHED).toList();
        }
        return items;
    }

    @Transactional(readOnly = true)
    public Experience get(UUID id) {
        Experience experience = experiences.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Experience"));
        CatalogVisibility.assertReadable(experience.getStatus(), "Experience");
        return experience;
    }

    @Transactional
    public Experience create(ExperienceApi.WriteRequest request) {
        return create(
                requireMission(request.missionId()),
                requireHost(request.hostId()),
                request.title().trim(),
                request.description(),
                request.price(),
                request.currency().trim().toUpperCase(),
                request.defaultSlotCapacity(),
                request.status()
        );
    }

    @Transactional
    public Experience create(
            Mission mission,
            User host,
            String title,
            String description,
            BigDecimal price,
            String currency,
            int defaultSlotCapacity,
            PublishStatus status
    ) {
        if (host.getRole() != UserRole.HOST) {
            throw new HostRequiredException();
        }
        return experiences.save(new Experience(
                mission,
                host,
                title,
                description,
                price,
                currency,
                defaultSlotCapacity,
                status
        ));
    }

    @Transactional
    public Experience update(UUID id, ExperienceApi.WriteRequest request) {
        Experience experience = experiences.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Experience"));
        User host = requireHost(request.hostId());
        if (host.getRole() != UserRole.HOST) {
            throw new HostRequiredException();
        }
        experience.update(
                requireMission(request.missionId()),
                host,
                request.title().trim(),
                request.description(),
                request.price(),
                request.currency().trim().toUpperCase(),
                request.defaultSlotCapacity(),
                request.status()
        );
        return experience;
    }

    @Transactional
    public void delete(UUID id) {
        Experience experience = experiences.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Experience"));
        if (rules.existsByExperienceId(id) || occurrences.existsByExperienceId(id)) {
            throw new ResourceConflictException("Experience still has availability or occurrences");
        }
        experiences.delete(experience);
    }

    private Mission requireMission(UUID missionId) {
        return missions.findById(missionId)
                .orElseThrow(() -> new ResourceNotFoundException("Mission"));
    }

    private User requireHost(UUID hostId) {
        return users.findById(hostId)
                .orElseThrow(() -> new ResourceNotFoundException("User"));
    }
}
