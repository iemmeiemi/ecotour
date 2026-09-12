package com.ecotour.domains.catalog.missions;

import com.ecotour.domains.catalog.collections.CollectionMissionRepository;
import com.ecotour.domains.catalog.experiences.ExperienceRepository;

import com.ecotour.domains.community.Community;
import com.ecotour.domains.community.CommunityRepository;
import com.ecotour.domains.participation.MissionParticipationRepository;
import com.ecotour.shared.api.CatalogVisibility;
import com.ecotour.shared.api.DuplicateSlugException;
import com.ecotour.shared.api.ResourceConflictException;
import com.ecotour.shared.api.ResourceNotFoundException;
import com.ecotour.shared.domain.PublishStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class MissionService {

    private final MissionRepository missions;
    private final CommunityRepository communities;
    private final ExperienceRepository experiences;
    private final CollectionMissionRepository collectionMissions;
    private final MissionParticipationRepository participations;

    public MissionService(
            MissionRepository missions,
            CommunityRepository communities,
            ExperienceRepository experiences,
            CollectionMissionRepository collectionMissions,
            MissionParticipationRepository participations
    ) {
        this.missions = missions;
        this.communities = communities;
        this.experiences = experiences;
        this.collectionMissions = collectionMissions;
        this.participations = participations;
    }

    @Transactional(readOnly = true)
    public List<Mission> list(UUID communityId) {
        List<Mission> items;
        if (communityId != null) {
            Community community = communities.findById(communityId)
                    .orElseThrow(() -> new ResourceNotFoundException("Community"));
            CatalogVisibility.assertReadable(community.getStatus(), "Community");
            items = missions.findByCommunityId(communityId);
        } else if (CatalogVisibility.includeUnpublished()) {
            items = missions.findAll();
        } else {
            items = missions.findByStatus(PublishStatus.PUBLISHED);
        }
        if (!CatalogVisibility.includeUnpublished()) {
            return items.stream().filter(mission -> mission.getStatus() == PublishStatus.PUBLISHED).toList();
        }
        return items;
    }

    @Transactional(readOnly = true)
    public Mission get(UUID id) {
        Mission mission = missions.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Mission"));
        CatalogVisibility.assertReadable(mission.getStatus(), "Mission");
        return mission;
    }

    @Transactional
    public Mission create(MissionApi.WriteRequest request) {
        Community community = communities.findById(request.communityId())
                .orElseThrow(() -> new ResourceNotFoundException("Community"));
        String slug = normalizeSlug(request.slug());
        if (missions.existsBySlug(slug)) {
            throw new DuplicateSlugException();
        }
        return missions.save(new Mission(
                community,
                request.title().trim(),
                slug,
                request.description(),
                request.status()
        ));
    }

    @Transactional
    public Mission update(UUID id, MissionApi.WriteRequest request) {
        Mission mission = missions.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Mission"));
        Community community = communities.findById(request.communityId())
                .orElseThrow(() -> new ResourceNotFoundException("Community"));
        String slug = normalizeSlug(request.slug());
        if (missions.existsBySlugAndIdNot(slug, id)) {
            throw new DuplicateSlugException();
        }
        mission.update(community, request.title().trim(), slug, request.description(), request.status());
        return mission;
    }

    @Transactional
    public void delete(UUID id) {
        Mission mission = missions.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Mission"));
        if (experiences.existsByMissionId(id)
                || collectionMissions.existsByMissionId(id)
                || participations.existsByMissionId(id)) {
            throw new ResourceConflictException("Mission is still referenced");
        }
        missions.delete(mission);
    }

    private static String normalizeSlug(String slug) {
        return slug.trim().toLowerCase();
    }
}
