package com.ecotour.domains.catalog.schedules;

import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface ScheduleOccurrenceRepository extends JpaRepository<ScheduleOccurrence, UUID> {

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select o from ScheduleOccurrence o where o.id = :id")
    Optional<ScheduleOccurrence> lockById(@Param("id") UUID id);

    List<ScheduleOccurrence> findByExperienceId(UUID experienceId);

    List<ScheduleOccurrence> findByAvailabilityRule_Id(UUID ruleId);

    boolean existsByExperienceId(UUID experienceId);

    boolean existsByExperienceIdAndStartsAt(UUID experienceId, Instant startsAt);
}
