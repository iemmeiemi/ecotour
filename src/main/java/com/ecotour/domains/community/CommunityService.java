package com.ecotour.domains.community;

import com.ecotour.domains.catalog.missions.MissionRepository;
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
public class CommunityService {

    private final CommunityRepository communities;
    private final MissionRepository missions;

    public CommunityService(CommunityRepository communities, MissionRepository missions) {
        this.communities = communities;
        this.missions = missions;
    }

    @Transactional(readOnly = true)
    public List<Community> list() {
        if (CatalogVisibility.includeUnpublished()) {
            return communities.findAll();
        }
        return communities.findByStatus(PublishStatus.PUBLISHED);
    }

    @Transactional(readOnly = true)
    public Community get(UUID id) {
        Community community = communities.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Community"));
        CatalogVisibility.assertReadable(community.getStatus(), "Community");
        return community;
    }

    @Transactional
    public Community create(CommunityApi.WriteRequest request) {
        String slug = normalizeSlug(request.slug());
        if (communities.existsBySlug(slug)) {
            throw new DuplicateSlugException();
        }
        return communities.save(new Community(request.name().trim(), slug, request.description(), request.status()));
    }

    @Transactional
    public Community update(UUID id, CommunityApi.WriteRequest request) {
        Community community = communities.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Community"));
        String slug = normalizeSlug(request.slug());
        if (communities.existsBySlugAndIdNot(slug, id)) {
            throw new DuplicateSlugException();
        }
        community.update(request.name().trim(), slug, request.description(), request.status());
        return community;
    }

    @Transactional
    public void delete(UUID id) {
        Community community = communities.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Community"));
        if (missions.existsByCommunityId(id)) {
            throw new ResourceConflictException("Community still has missions");
        }
        communities.delete(community);
    }

    private static String normalizeSlug(String slug) {
        return slug.trim().toLowerCase();
    }
}
