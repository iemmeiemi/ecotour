package com.ecotour.domains.catalog.collections;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CollectionMissionRepository extends JpaRepository<CollectionMission, CollectionMissionId> {

    List<CollectionMission> findByCollectionId(java.util.UUID collectionId);

    List<CollectionMission> findByMissionId(java.util.UUID missionId);

    boolean existsByCollectionId(java.util.UUID collectionId);

    boolean existsByMissionId(java.util.UUID missionId);
}
