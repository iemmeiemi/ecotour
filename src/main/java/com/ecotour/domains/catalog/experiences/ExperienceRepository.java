package com.ecotour.domains.catalog.experiences;

import com.ecotour.shared.domain.PublishStatus;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ExperienceRepository extends JpaRepository<Experience, UUID> {

    List<Experience> findByMissionId(UUID missionId);

    List<Experience> findByHostId(UUID hostId);

    List<Experience> findByStatus(PublishStatus status);

    boolean existsByMissionId(UUID missionId);
}
