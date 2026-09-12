package com.ecotour.domains.catalog.availability;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface AvailabilitySlotRepository extends JpaRepository<AvailabilitySlot, UUID> {

    List<AvailabilitySlot> findByRule_Id(UUID ruleId);

    boolean existsByRule_Id(UUID ruleId);
}
