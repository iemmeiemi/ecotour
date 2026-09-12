package com.ecotour.domains.participation;

import com.ecotour.domains.booking.Booking;
import com.ecotour.domains.catalog.missions.Mission;
import com.ecotour.domains.identity.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.PreUpdate;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "mission_participations")
public class MissionParticipation {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private User user;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "mission_id", nullable = false)
    private Mission mission;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "booking_id")
    private Booking booking;

    @Enumerated(EnumType.STRING)
    @Column(name = "participation_type", nullable = false, length = 32)
    private ParticipationType participationType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private ParticipationStatus status;

    @Column(name = "started_at")
    private Instant startedAt;

    @Column(name = "completed_at")
    private Instant completedAt;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected MissionParticipation() {
    }

    public static MissionParticipation selfGuided(User user, Mission mission) {
        MissionParticipation participation = new MissionParticipation();
        participation.user = user;
        participation.mission = mission;
        participation.booking = null;
        participation.participationType = ParticipationType.SELF_GUIDED;
        participation.status = ParticipationStatus.STARTED;
        participation.startedAt = Instant.now();
        return participation;
    }

    public static MissionParticipation hosted(User user, Mission mission, Booking booking) {
        MissionParticipation participation = new MissionParticipation();
        participation.user = user;
        participation.mission = mission;
        participation.booking = booking;
        participation.participationType = ParticipationType.HOSTED;
        participation.status = ParticipationStatus.STARTED;
        participation.startedAt = Instant.now();
        return participation;
    }

    public void markCompleted(Instant at) {
        this.status = ParticipationStatus.COMPLETED;
        this.completedAt = at;
    }

    @PrePersist
    void onCreate() {
        if (id == null) {
            id = UUID.randomUUID();
        }
        Instant now = Instant.now();
        createdAt = now;
        updatedAt = now;
    }

    @PreUpdate
    void onUpdate() {
        updatedAt = Instant.now();
    }

    public UUID getId() {
        return id;
    }

    public User getUser() {
        return user;
    }

    public Mission getMission() {
        return mission;
    }

    public Booking getBooking() {
        return booking;
    }

    public ParticipationType getParticipationType() {
        return participationType;
    }

    public ParticipationStatus getStatus() {
        return status;
    }

    public Instant getStartedAt() {
        return startedAt;
    }

    public Instant getCompletedAt() {
        return completedAt;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
