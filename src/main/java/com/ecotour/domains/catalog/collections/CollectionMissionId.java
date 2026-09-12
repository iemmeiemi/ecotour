package com.ecotour.domains.catalog.collections;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

import java.io.Serializable;
import java.util.Objects;
import java.util.UUID;

@Embeddable
public class CollectionMissionId implements Serializable {

    @Column(name = "collection_id")
    private UUID collectionId;

    @Column(name = "mission_id")
    private UUID missionId;

    protected CollectionMissionId() {
    }

    public CollectionMissionId(UUID collectionId, UUID missionId) {
        this.collectionId = collectionId;
        this.missionId = missionId;
    }

    public UUID getCollectionId() {
        return collectionId;
    }

    public UUID getMissionId() {
        return missionId;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof CollectionMissionId that)) {
            return false;
        }
        return Objects.equals(collectionId, that.collectionId)
                && Objects.equals(missionId, that.missionId);
    }

    @Override
    public int hashCode() {
        return Objects.hash(collectionId, missionId);
    }
}
