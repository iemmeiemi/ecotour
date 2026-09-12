package com.ecotour.domains.impact;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface ImpactRepository extends JpaRepository<Impact, UUID> {

    List<Impact> findByParticipationId(UUID participationId);

    boolean existsByParticipationId(UUID participationId);
}
