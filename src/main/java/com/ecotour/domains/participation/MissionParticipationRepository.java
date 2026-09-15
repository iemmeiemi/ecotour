package com.ecotour.domains.participation;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;
import java.util.Optional;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface MissionParticipationRepository extends JpaRepository<MissionParticipation, UUID> {

    List<MissionParticipation> findByUser_IdOrderByCreatedAtDesc(UUID userId);
    Optional<MissionParticipation> findFirstByBooking_IdOrderByCreatedAtDesc(UUID bookingId);

    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from MissionParticipation p where p.id = :id")
    Optional<MissionParticipation> lockById(@Param("id") UUID id);

    boolean existsByBooking_Id(UUID bookingId);

    boolean existsByMissionId(UUID missionId);

    List<MissionParticipation> findByUser_IdAndMissionIdOrderByCreatedAtDesc(UUID userId, UUID missionId);

    List<MissionParticipation> findByUser_IdAndMissionIdIn(UUID userId, Collection<UUID> missionIds);
}
