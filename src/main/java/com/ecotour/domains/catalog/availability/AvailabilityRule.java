package com.ecotour.domains.catalog.availability;

import com.ecotour.domains.catalog.experiences.Experience;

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
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.DayOfWeek;
import java.time.Instant;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

@Entity
@Table(name = "experience_availability_rules")
public class AvailabilityRule {

    @Id
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "experience_id", nullable = false)
    private Experience experience;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private AvailabilityMode mode;

    @Column(name = "start_date")
    private LocalDate startDate;

    @Column(name = "end_date")
    private LocalDate endDate;

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(columnDefinition = "jsonb")
    private List<DayOfWeek> weekdays = new ArrayList<>();

    @JdbcTypeCode(SqlTypes.JSON)
    @Column(name = "specific_dates", columnDefinition = "jsonb")
    private List<LocalDate> specificDates = new ArrayList<>();

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 32)
    private AvailabilityStatus status;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    protected AvailabilityRule() {
    }

    public AvailabilityRule(
            Experience experience,
            AvailabilityMode mode,
            LocalDate startDate,
            LocalDate endDate,
            List<DayOfWeek> weekdays,
            List<LocalDate> specificDates,
            AvailabilityStatus status
    ) {
        this.experience = experience;
        this.mode = mode;
        this.startDate = startDate;
        this.endDate = endDate;
        this.weekdays = weekdays == null ? new ArrayList<>() : new ArrayList<>(weekdays);
        this.specificDates = specificDates == null ? new ArrayList<>() : new ArrayList<>(specificDates);
        this.status = status;
    }

    public void update(
            AvailabilityMode mode,
            LocalDate startDate,
            LocalDate endDate,
            List<DayOfWeek> weekdays,
            List<LocalDate> specificDates,
            AvailabilityStatus status
    ) {
        this.mode = mode;
        this.startDate = startDate;
        this.endDate = endDate;
        this.weekdays = weekdays == null ? new ArrayList<>() : new ArrayList<>(weekdays);
        this.specificDates = specificDates == null ? new ArrayList<>() : new ArrayList<>(specificDates);
        this.status = status;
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

    public Experience getExperience() {
        return experience;
    }

    public AvailabilityMode getMode() {
        return mode;
    }

    public LocalDate getStartDate() {
        return startDate;
    }

    public LocalDate getEndDate() {
        return endDate;
    }

    public List<DayOfWeek> getWeekdays() {
        return weekdays == null ? List.of() : List.copyOf(weekdays);
    }

    public List<LocalDate> getSpecificDates() {
        return specificDates == null ? List.of() : List.copyOf(specificDates);
    }

    public AvailabilityStatus getStatus() {
        return status;
    }

    public Instant getCreatedAt() {
        return createdAt;
    }

    public Instant getUpdatedAt() {
        return updatedAt;
    }
}
