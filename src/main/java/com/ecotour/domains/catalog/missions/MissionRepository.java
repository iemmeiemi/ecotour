package com.ecotour.domains.catalog.missions;

import com.ecotour.shared.domain.PublishStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MissionRepository extends JpaRepository<Mission, UUID> {

    Optional<Mission> findBySlug(String slug);

    List<Mission> findByCommunityId(UUID communityId);

    List<Mission> findByStatus(PublishStatus status);

    boolean existsBySlug(String slug);

    boolean existsBySlugAndIdNot(String slug, UUID id);

    boolean existsByCommunityId(UUID communityId);
}
