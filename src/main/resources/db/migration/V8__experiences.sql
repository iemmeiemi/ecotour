CREATE TABLE experiences (
    id UUID PRIMARY KEY,
    mission_id UUID NOT NULL REFERENCES missions (id),
    host_id UUID NOT NULL REFERENCES users (id),
    title VARCHAR(200) NOT NULL,
    description TEXT,
    price NUMERIC(12, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    capacity_per_day INT NOT NULL,
    status VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT chk_experiences_price CHECK (price >= 0),
    CONSTRAINT chk_experiences_capacity_per_day CHECK (capacity_per_day > 0),
    CONSTRAINT chk_experiences_status CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED'))
);

CREATE INDEX ix_experiences_mission_id ON experiences (mission_id);
CREATE INDEX ix_experiences_host_id ON experiences (host_id);
