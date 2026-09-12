package com.ecotour.domains.impact;

import com.ecotour.domains.participation.MissionParticipation;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.Map;
import java.util.UUID;

@Entity
@Table(name = "impacts")
public class Impact {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "participation_id", nullable = false)
    private MissionParticipation participation;

    @Column(name = "impact_type", nullable = false, length = 64)
    private String impactType;

    @Column(precision = 14, scale = 4)
    private BigDecimal value;

    @Column(length = 32)
    private String unit;

    @Column(name = "evidence_ref", columnDefinition = "TEXT")
    private String evidenceRef;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private Map<String, Object> metadata;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected Impact() {
    }

    public Impact(
            MissionParticipation participation,
            String impactType,
            BigDecimal value,
            String unit,
            String evidenceRef,
            Map<String, Object> metadata
    ) {
        this.participation = participation;
        this.impactType = impactType;
        this.value = value;
        this.unit = unit;
        this.evidenceRef = evidenceRef;
        this.metadata = metadata;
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

    public String getImpactType() {
        return impactType;
    }

    public BigDecimal getValue() {
        return value;
    }

    public String getUnit() {
        return unit;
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

    public void update(
            MissionParticipation participation,
            String impactType,
            BigDecimal value,
            String unit,
            String evidenceRef,
            Map<String, Object> metadata
    ) {
        this.participation = participation;
        this.impactType = impactType;
        this.value = value;
        this.unit = unit;
        this.evidenceRef = evidenceRef;
        this.metadata = metadata;
    }
}
