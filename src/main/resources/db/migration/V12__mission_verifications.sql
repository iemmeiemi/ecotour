CREATE TABLE mission_verifications (
    id UUID PRIMARY KEY,
    participation_id UUID NOT NULL REFERENCES mission_participations (id),
    verification_type VARCHAR(32) NOT NULL,
    status VARCHAR(32) NOT NULL,
    verified_by UUID REFERENCES users (id),
    evidence_ref TEXT,
    metadata JSONB,
    verified_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT chk_mission_verifications_type CHECK (
        verification_type IN ('HOST', 'QR_CODE', 'EVIDENCE')
    ),
    CONSTRAINT chk_mission_verifications_status CHECK (
        status IN ('PENDING', 'VERIFIED', 'REJECTED')
    )
);

CREATE INDEX ix_mission_verifications_participation_id
    ON mission_verifications (participation_id);
