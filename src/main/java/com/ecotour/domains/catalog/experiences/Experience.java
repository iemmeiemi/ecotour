package com.ecotour.domains.catalog.experiences;

import com.ecotour.domains.catalog.missions.Mission;

import com.ecotour.domains.identity.User;
import com.ecotour.shared.domain.PublishStatus;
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

import java.math.BigDecimal;
import java.time.Instant;
import java.util.UUID;

@Entity
@Table(name = "experiences")
public class Experience {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "mission_id", nullable = false)
    private Mission mission;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "host_id", nullable = false)
    private User host;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal price;

    @Column(nullable = false, length = 3)
    private String currency;

    @Column(name = "default_slot_capacity", nullable = false)
    private int defaultSlotCapacity;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private PublishStatus status;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected Experience() {
    }

    public Experience(
            Mission mission,
            User host,
            String title,
            String description,
            BigDecimal price,
            String currency,
            int defaultSlotCapacity,
            PublishStatus status
    ) {
        this.mission = mission;
        this.host = host;
        this.title = title;
        this.description = description;
        this.price = price;
        this.currency = currency;
        this.defaultSlotCapacity = defaultSlotCapacity;
        this.status = status;
    }

    public void updatePrice(BigDecimal price) {
        this.price = price;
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

    public Mission getMission() {
        return mission;
    }

    public User getHost() {
        return host;
    }

    public String getTitle() {
        return title;
    }

    public String getDescription() {
        return description;
    }

    public BigDecimal getPrice() {
        return price;
    }

    public String getCurrency() {
        return currency;
    }

    public int getDefaultSlotCapacity() {
        return defaultSlotCapacity;
    }

    public PublishStatus getStatus() {
        return status;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }

    public void update(
            Mission mission,
            User host,
            String title,
            String description,
            BigDecimal price,
            String currency,
            int defaultSlotCapacity,
            PublishStatus status
    ) {
        this.mission = mission;
        this.host = host;
        this.title = title;
        this.description = description;
        this.price = price;
        this.currency = currency;
        this.defaultSlotCapacity = defaultSlotCapacity;
        this.status = status;
    }
}
