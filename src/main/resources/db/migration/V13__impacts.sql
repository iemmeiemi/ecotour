CREATE TABLE impacts (
    id UUID PRIMARY KEY,
    participation_id UUID NOT NULL REFERENCES mission_participations (id),
    impact_type VARCHAR(64) NOT NULL,
    value NUMERIC(14, 4),
    unit VARCHAR(32),
    evidence_ref TEXT,
    metadata JSONB,
    created_at TIMESTAMPTZ NOT NULL
);

CREATE INDEX ix_impacts_participation_id ON impacts (participation_id);
