package com.ecotour.domains.qr;

import com.ecotour.domains.catalog.missions.Mission;
import com.ecotour.domains.identity.User;
import com.ecotour.domains.participation.MissionParticipation;
import com.ecotour.domains.participation.MissionVerification;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "qr_scans")
public class QrScan {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "qr_code_id", nullable = false)
    private QrCode qrCode;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id")
    private User user;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "participation_id")
    private MissionParticipation participation;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "mission_id")
    private Mission mission;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "verification_id")
    private MissionVerification verification;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private QrScanResult result;

    @Column(name = "idempotency_key", length = 64)
    private String idempotencyKey;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected QrScan() {
    }

    public QrScan(
            QrCode qrCode,
            User user,
            MissionParticipation participation,
            Mission mission,
            MissionVerification verification,
            QrScanResult result,
            String idempotencyKey
    ) {
        this.qrCode = qrCode;
        this.user = user;
        this.participation = participation;
        this.mission = mission;
        this.verification = verification;
        this.result = result;
        this.idempotencyKey = idempotencyKey;
    }

    @PrePersist
    void onCreate() {
        if (id == null) {
            id = UUID.randomUUID();
        }
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    public UUID getId() {
        return id;
    }

    public QrCode getQrCode() {
        return qrCode;
    }

    public User getUser() {
        return user;
    }

    public MissionParticipation getParticipation() {
        return participation;
    }

    public Mission getMission() {
        return mission;
    }

    public MissionVerification getVerification() {
        return verification;
    }

    public QrScanResult getResult() {
        return result;
    }

    public String getIdempotencyKey() {
        return idempotencyKey;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
