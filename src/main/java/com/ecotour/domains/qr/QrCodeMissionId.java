package com.ecotour.domains.qr;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.Objects;
import java.util.UUID;

@Embeddable
public class QrCodeMissionId implements Serializable {

    @Column(name = "qr_code_id")
    private UUID qrCodeId;

    @Column(name = "mission_id")
    private UUID missionId;

    protected QrCodeMissionId() {
    }

    public QrCodeMissionId(UUID qrCodeId, UUID missionId) {
        this.qrCodeId = qrCodeId;
        this.missionId = missionId;
    }

    public UUID getQrCodeId() {
        return qrCodeId;
    }

    public UUID getMissionId() {
        return missionId;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof QrCodeMissionId that)) {
            return false;
        }
        return Objects.equals(qrCodeId, that.qrCodeId) && Objects.equals(missionId, that.missionId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(qrCodeId, missionId);
    }
}
