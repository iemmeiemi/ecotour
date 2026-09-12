package com.ecotour.domains.qr;

import com.ecotour.domains.catalog.missions.Mission;
import jakarta.persistence.Column;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.MapsId;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.Instant;

@Entity
@Table(name = "qr_code_missions")
public class QrCodeMission {

    @EmbeddedId
    private QrCodeMissionId id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId("qrCodeId")
    @JoinColumn(name = "qr_code_id", nullable = false)
    private QrCode qrCode;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId("missionId")
    @JoinColumn(name = "mission_id", nullable = false)
    private Mission mission;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected QrCodeMission() {
    }

    public QrCodeMission(QrCode qrCode, Mission mission) {
        this.qrCode = qrCode;
        this.mission = mission;
        if (qrCode.getId() != null && mission.getId() != null) {
            this.id = new QrCodeMissionId(qrCode.getId(), mission.getId());
        }
    }

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
        if (id == null && qrCode.getId() != null && mission.getId() != null) {
            id = new QrCodeMissionId(qrCode.getId(), mission.getId());
        }
    }

    public QrCodeMissionId getId() {
        return id;
    }

    public QrCode getQrCode() {
        return qrCode;
    }

    public Mission getMission() {
        return mission;
    }
}
