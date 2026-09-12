package com.ecotour.domains.catalog.availability;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface AvailabilityRuleRepository extends JpaRepository<AvailabilityRule, UUID> {

    List<AvailabilityRule> findByExperienceId(UUID experienceId);

    boolean existsByExperienceId(UUID experienceId);
}
