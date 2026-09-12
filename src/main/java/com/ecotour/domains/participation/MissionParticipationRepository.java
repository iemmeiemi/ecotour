package com.ecotour.domains.participation;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.Collection;
import java.util.List;
import java.util.UUID;

public interface MissionParticipationRepository extends JpaRepository<MissionParticipation, UUID> {

    boolean existsByBooking_Id(UUID bookingId);

    boolean existsByMissionId(UUID missionId);

    List<MissionParticipation> findByUser_IdAndMissionIdOrderByCreatedAtDesc(UUID userId, UUID missionId);

    List<MissionParticipation> findByUser_IdAndMissionIdIn(UUID userId, Collection<UUID> missionIds);
}
