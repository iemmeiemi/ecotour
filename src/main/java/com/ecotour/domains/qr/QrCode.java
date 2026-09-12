package com.ecotour.domains.qr;

import com.ecotour.domains.catalog.experiences.Experience;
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
@Table(name = "qr_codes")
public class QrCode {

    @Id
    private UUID id;

    @Column(name = "public_token", nullable = false, unique = true, length = 64)
    private String publicToken;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private QrType type;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private QrStatus status;

    @Column(name = "scan_limit")
    private Integer scanLimit;

    @Column(name = "scan_count", nullable = false)
    private int scanCount;

    @Column(name = "expires_at")
    private Instant expiresAt;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "created_by", nullable = false)
    private User createdBy;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private QrSource source;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "experience_id")
    private Experience experience;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected QrCode() {
    }

    public QrCode(
            String publicToken,
            QrType type,
            Integer scanLimit,
            Instant expiresAt,
            User createdBy,
            QrSource source,
            Experience experience
    ) {
        this.publicToken = publicToken;
        this.type = type;
        this.status = QrStatus.ACTIVE;
        this.scanLimit = scanLimit;
        this.scanCount = 0;
        this.expiresAt = expiresAt;
        this.createdBy = createdBy;
        this.source = source;
        this.experience = experience;
    }

    public void changeStatus(QrStatus status) {
        this.status = status;
    }

    public void incrementScanCount() {
        this.scanCount++;
    }

    public boolean limitedUseExhausted() {
        return type == QrType.LIMITED_USE && scanLimit != null && scanCount >= scanLimit;
    }

    public boolean expired(Instant now) {
        return type == QrType.LIMITED_USE && expiresAt != null && !expiresAt.isAfter(now);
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

    public String getPublicToken() {
        return publicToken;
    }

    public QrType getType() {
        return type;
    }

    public QrStatus getStatus() {
        return status;
    }

    public Integer getScanLimit() {
        return scanLimit;
    }

    public int getScanCount() {
        return scanCount;
    }

    public Instant getExpiresAt() {
        return expiresAt;
    }

    public User getCreatedBy() {
        return createdBy;
    }

    public QrSource getSource() {
        return source;
    }

    public Experience getExperience() {
        return experience;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
