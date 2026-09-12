package com.ecotour.domains.participation;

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
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "mission_verifications")
public class MissionVerification {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "participation_id", nullable = false)
    private MissionParticipation participation;

    @Enumerated(EnumType.STRING)
    @Column(name = "verification_type", nullable = false, length = 32)
    private VerificationType verificationType;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private VerificationStatus status;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "verified_by")
    private User verifiedBy;

    @Column(name = "evidence_ref", columnDefinition = "TEXT")
    private String evidenceRef;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private Map<String, Object> metadata;

    @Column(name = "verified_at")
    private Instant verifiedAt;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected MissionVerification() {
    }

    public MissionVerification(
            MissionParticipation participation,
            VerificationType verificationType,
            VerificationStatus status,
            User verifiedBy,
            String evidenceRef,
            Map<String, Object> metadata,
            Instant verifiedAt
    ) {
        this.participation = participation;
        this.verificationType = verificationType;
        this.status = status;
        this.verifiedBy = verifiedBy;
        this.evidenceRef = evidenceRef;
        this.metadata = metadata;
        this.verifiedAt = verifiedAt;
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

    public MissionParticipation getParticipation() {
        return participation;
    }

    public VerificationType getVerificationType() {
        return verificationType;
    }

    public VerificationStatus getStatus() {
        return status;
    }

    public Instant getVerifiedAt() {
        return verifiedAt;
    }

    public User getVerifiedBy() {
        return verifiedBy;
    }

    public String getEvidenceRef() {
        return evidenceRef;
    }

    public Map<String, Object> getMetadata() {
        return metadata;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }
}
