package com.ecotour.domains.participation;

import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface MissionVerificationRepository extends JpaRepository<MissionVerification, UUID> {

    List<MissionVerification> findByParticipationId(UUID participationId);

    boolean existsByParticipationId(UUID participationId);

    boolean existsByParticipation_IdAndVerificationTypeAndEvidenceRef(
            UUID participationId,
            VerificationType verificationType,
            String evidenceRef
    );

    Optional<MissionVerification> findByParticipation_IdAndVerificationTypeAndEvidenceRef(
            UUID participationId,
            VerificationType verificationType,
            String evidenceRef
    );
}
