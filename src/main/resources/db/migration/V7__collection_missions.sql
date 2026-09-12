CREATE TABLE collection_missions (
    collection_id UUID NOT NULL REFERENCES collections (id),
    mission_id UUID NOT NULL REFERENCES missions (id),
    sort_order INT,
    created_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT pk_collection_missions PRIMARY KEY (collection_id, mission_id)
);

CREATE INDEX ix_collection_missions_mission_id ON collection_missions (mission_id);
