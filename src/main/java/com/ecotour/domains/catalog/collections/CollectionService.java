package com.ecotour.domains.catalog.collections;

import com.ecotour.domains.catalog.missions.Mission;
import com.ecotour.domains.catalog.missions.MissionRepository;

import com.ecotour.shared.api.CatalogVisibility;
import com.ecotour.shared.api.DuplicateSlugException;
import com.ecotour.shared.api.ResourceConflictException;
import com.ecotour.shared.api.ResourceNotFoundException;
import com.ecotour.shared.domain.PublishStatus;
import org.hibernate.Hibernate;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
public class CollectionService {

    private final CollectionRepository collections;
    private final CollectionMissionRepository collectionMissions;
    private final MissionRepository missions;

    public CollectionService(
            CollectionRepository collections,
            CollectionMissionRepository collectionMissions,
            MissionRepository missions
    ) {
        this.collections = collections;
        this.collectionMissions = collectionMissions;
        this.missions = missions;
    }

    @Transactional(readOnly = true)
    public List<Collection> list() {
        if (CatalogVisibility.includeUnpublished()) {
            return collections.findAll();
        }
        return collections.findByStatus(PublishStatus.PUBLISHED);
    }

    @Transactional(readOnly = true)
    public Collection get(UUID id) {
        Collection collection = collections.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Collection"));
        CatalogVisibility.assertReadable(collection.getStatus(), "Collection");
        return collection;
    }

    @Transactional
    public Collection create(CollectionApi.WriteRequest request) {
        String slug = normalizeSlug(request.slug());
        if (collections.existsBySlug(slug)) {
            throw new DuplicateSlugException();
        }
        return collections.save(new Collection(request.name().trim(), slug, request.description(), request.status()));
    }

    @Transactional
    public Collection update(UUID id, CollectionApi.WriteRequest request) {
        Collection collection = collections.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Collection"));
        String slug = normalizeSlug(request.slug());
        if (collections.existsBySlugAndIdNot(slug, id)) {
            throw new DuplicateSlugException();
        }
        collection.update(request.name().trim(), slug, request.description(), request.status());
        return collection;
    }

    @Transactional
    public void delete(UUID id) {
        Collection collection = collections.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Collection"));
        if (collectionMissions.existsByCollectionId(id)) {
            throw new ResourceConflictException("Collection still has missions");
        }
        collections.delete(collection);
    }

    @Transactional(readOnly = true)
    public List<CollectionMission> listMissions(UUID collectionId) {
        get(collectionId);
        List<CollectionMission> links = collectionMissions.findByCollectionId(collectionId);
        links.forEach(link -> Hibernate.initialize(link.getMission()));
        if (CatalogVisibility.includeUnpublished()) {
            return links;
        }
        return links.stream()
                .filter(link -> link.getMission().getStatus() == PublishStatus.PUBLISHED)
                .toList();
    }

    @Transactional
    public CollectionMission addMission(UUID collectionId, CollectionApi.LinkRequest request) {
        Collection collection = collections.findById(collectionId)
                .orElseThrow(() -> new ResourceNotFoundException("Collection"));
        Mission mission = missions.findById(request.missionId())
                .orElseThrow(() -> new ResourceNotFoundException("Mission"));
        CollectionMissionId linkId = new CollectionMissionId(collection.getId(), mission.getId());
        if (collectionMissions.existsById(linkId)) {
            throw new ResourceConflictException("Mission is already in this collection");
        }
        return collectionMissions.save(new CollectionMission(collection, mission, request.sortOrder()));
    }

    @Transactional
    public void removeMission(UUID collectionId, UUID missionId) {
        CollectionMissionId linkId = new CollectionMissionId(collectionId, missionId);
        if (!collectionMissions.existsById(linkId)) {
            throw new ResourceNotFoundException("Collection mission");
        }
        collectionMissions.deleteById(linkId);
    }

    private static String normalizeSlug(String slug) {
        return slug.trim().toLowerCase();
    }
}
