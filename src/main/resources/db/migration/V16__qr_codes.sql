-- QR is a verification mechanism, not a top-level business domain.
-- LIMITED_USE enforces scan_limit; PERMANENT is a managed reusable resource.

CREATE TABLE qr_codes (
    id UUID PRIMARY KEY,
    public_token VARCHAR(64) NOT NULL,
    type VARCHAR(32) NOT NULL,
    status VARCHAR(32) NOT NULL,
    scan_limit INT,
    scan_count INT NOT NULL DEFAULT 0,
    expires_at TIMESTAMPTZ,
    created_by UUID NOT NULL REFERENCES users (id),
    source VARCHAR(32) NOT NULL,
    experience_id UUID REFERENCES experiences (id),
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uk_qr_codes_public_token UNIQUE (public_token),
    CONSTRAINT chk_qr_codes_type CHECK (type IN ('LIMITED_USE', 'PERMANENT')),
    CONSTRAINT chk_qr_codes_status CHECK (status IN ('ACTIVE', 'INACTIVE')),
    CONSTRAINT chk_qr_codes_source CHECK (source IN ('ADMIN', 'HOST')),
    CONSTRAINT chk_qr_codes_scan_count CHECK (scan_count >= 0),
    CONSTRAINT chk_qr_codes_rules CHECK (
        (
            type = 'LIMITED_USE'
            AND scan_limit IS NOT NULL
            AND scan_limit > 0
        )
        OR (
            type = 'PERMANENT'
            AND scan_limit IS NULL
            AND expires_at IS NULL
        )
    )
);

CREATE INDEX ix_qr_codes_created_by ON qr_codes (created_by);
CREATE INDEX ix_qr_codes_experience_id ON qr_codes (experience_id);
CREATE INDEX ix_qr_codes_status ON qr_codes (status);

CREATE TABLE qr_code_missions (
    qr_code_id UUID NOT NULL REFERENCES qr_codes (id),
    mission_id UUID NOT NULL REFERENCES missions (id),
    created_at TIMESTAMPTZ NOT NULL,
    PRIMARY KEY (qr_code_id, mission_id)
);

CREATE INDEX ix_qr_code_missions_mission_id ON qr_code_missions (mission_id);

CREATE TABLE qr_scans (
    id UUID PRIMARY KEY,
    qr_code_id UUID NOT NULL REFERENCES qr_codes (id),
    user_id UUID REFERENCES users (id),
    participation_id UUID REFERENCES mission_participations (id),
    mission_id UUID REFERENCES missions (id),
    verification_id UUID REFERENCES mission_verifications (id),
    result VARCHAR(32) NOT NULL,
    idempotency_key VARCHAR(64),
    created_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT chk_qr_scans_result CHECK (
        result IN (
            'SUCCESS',
            'INVALID',
            'EXPIRED',
            'SCAN_LIMIT_REACHED',
            'INACTIVE',
            'MISSION_MISMATCH',
            'PENDING_ADDITIONAL_VERIFICATION'
        )
    )
);

CREATE INDEX ix_qr_scans_qr_code_id ON qr_scans (qr_code_id);

CREATE UNIQUE INDEX ux_qr_scans_idempotency
    ON qr_scans (qr_code_id, idempotency_key)
    WHERE idempotency_key IS NOT NULL;
