package com.ecotour.domains.participation;

import com.ecotour.domains.booking.Booking;
import com.ecotour.domains.booking.BookingRepository;
import com.ecotour.domains.booking.BookingStatus;
import com.ecotour.domains.identity.UserRole;
import com.ecotour.shared.api.ForbiddenException;
import com.ecotour.domains.catalog.missions.Mission;
import com.ecotour.domains.catalog.missions.MissionRepository;
import com.ecotour.domains.identity.User;
import com.ecotour.domains.impact.ImpactRepository;
import com.ecotour.shared.api.ResourceConflictException;
import com.ecotour.shared.api.ResourceNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@Service
public class ParticipationService {

    private final MissionParticipationRepository participations;
    private final MissionVerificationRepository verifications;
    private final MissionRepository missions;
    private final BookingRepository bookings;
    private final ImpactRepository impacts;

    public ParticipationService(
            MissionParticipationRepository participations,
            MissionVerificationRepository verifications,
            MissionRepository missions,
            BookingRepository bookings,
            ImpactRepository impacts
    ) {
        this.participations = participations;
        this.verifications = verifications;
        this.missions = missions;
        this.bookings = bookings;
        this.impacts = impacts;
    }

    @Transactional(readOnly = true)
    public List<MissionParticipation> list() {
        return participations.findAll();
    }

    @Transactional(readOnly = true)
    public List<MissionParticipation> listFor(User actor) {
        return actor.getRole() == UserRole.ADMIN ? participations.findAll() : participations.findByUser_IdOrderByCreatedAtDesc(actor.getId());
    }

    @Transactional(readOnly = true)
    public MissionParticipation getFor(User actor, UUID id) {
        MissionParticipation participation = get(id);
        if (actor.getRole() != UserRole.ADMIN && !participation.getUser().getId().equals(actor.getId())) throw new ForbiddenException("Participation belongs to another account");
        return participation;
    }

    @Transactional(readOnly = true)
    public MissionParticipation get(UUID id) {
        return participations.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Participation"));
    }

    @Transactional
    public MissionParticipation start(User user, UUID missionId, UUID bookingId) {
        Mission mission = missions.findById(missionId)
                .orElseThrow(() -> new ResourceNotFoundException("Mission"));
        if (bookingId == null) {
            return startSelfGuided(user, mission);
        }
        Booking booking = bookings.lockById(bookingId)
                .orElseThrow(() -> new ResourceNotFoundException("Booking"));
        return startHosted(user, mission, booking);
    }

    @Transactional
    public MissionParticipation startSelfGuided(User user, Mission mission) {
        return participations.save(MissionParticipation.selfGuided(user, mission));
    }

    @Transactional
    public MissionParticipation startHosted(User user, Mission mission, Booking booking) {
        if (!booking.getUser().getId().equals(user.getId())) throw new ForbiddenException("Booking belongs to another account");
        if (booking.getStatus() != BookingStatus.CONFIRMED) throw new ResourceConflictException("A confirmed booking is required");
        UUID bookedMissionId = booking.getOccurrence().getExperience().getMission().getId();
        if (!mission.getId().equals(bookedMissionId)) {
            throw new BookingMissionMismatchException();
        }
        return participations.findFirstByBooking_IdOrderByCreatedAtDesc(booking.getId())
                .orElseGet(() -> participations.save(MissionParticipation.hosted(user, mission, booking)));
    }

    @Transactional
    public MissionVerification complete(
            UUID participationId,
            VerificationType type,
            User verifiedBy,
            String evidenceRef
    ) {
        if (verifiedBy.getRole() != UserRole.ADMIN) throw new ForbiddenException("Use a recorded QR verification to complete your Mission");
        MissionParticipation participation = get(participationId);
        if (participation.getStatus() == ParticipationStatus.COMPLETED) {
            throw new ResourceConflictException("Participation is already completed");
        }
        return verifyAndComplete(participation, type, verifiedBy, evidenceRef);
    }

    @Transactional
    public MissionVerification verifyAndComplete(
            MissionParticipation participation,
            VerificationType type,
            User verifiedBy,
            String evidenceRef
    ) {
        Instant now = Instant.now();
        MissionVerification verification = verifications.save(new MissionVerification(
                participation,
                type,
                VerificationStatus.VERIFIED,
                verifiedBy,
                evidenceRef,
                Map.of(),
                now
        ));
        participation.markCompleted(now);
        participations.save(participation);
        return verification;
    }

    @Transactional(readOnly = true)
    public List<MissionVerification> listVerifications(UUID participationId) {
        get(participationId);
        return verifications.findByParticipationId(participationId);
    }

    @Transactional(readOnly = true)
    public MissionVerification getVerification(UUID id) {
        return verifications.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Verification"));
    }

    @Transactional
    public void deleteVerification(UUID id) {
        MissionVerification verification = getVerification(id);
        verifications.delete(verification);
    }

    @Transactional
    public void delete(UUID id) {
        MissionParticipation participation = get(id);
        if (verifications.existsByParticipationId(id) || impacts.existsByParticipationId(id)) {
            throw new ResourceConflictException("Participation still has verifications or impacts");
        }
        participations.delete(participation);
    }
}
