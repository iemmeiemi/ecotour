package com.ecotour.domains.catalog.collections;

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
@Table(name = "collection_missions")
public class CollectionMission {

    @EmbeddedId
    private CollectionMissionId id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId("collectionId")
    @JoinColumn(name = "collection_id", nullable = false)
    private Collection collection;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @MapsId("missionId")
    @JoinColumn(name = "mission_id", nullable = false)
    private Mission mission;

    @Column(name = "sort_order")
    private Integer sortOrder;

    @Column(name = "created_at", nullable = false)
    private Instant createdAt;

    protected CollectionMission() {
    }

    public CollectionMission(Collection collection, Mission mission, Integer sortOrder) {
        this.collection = collection;
        this.mission = mission;
        this.sortOrder = sortOrder;
        if (collection.getId() != null && mission.getId() != null) {
            this.id = new CollectionMissionId(collection.getId(), mission.getId());
        }
    }

    @PrePersist
    void onCreate() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }

    public CollectionMissionId getId() {
        return id;
    }

    public Collection getCollection() {
        return collection;
    }

    public Mission getMission() {
        return mission;
    }

    public Integer getSortOrder() {
        return sortOrder;
    }
}
