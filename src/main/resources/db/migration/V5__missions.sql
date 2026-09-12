CREATE TABLE missions (
    id UUID PRIMARY KEY,
    community_id UUID NOT NULL REFERENCES communities (id),
    title VARCHAR(200) NOT NULL,
    slug VARCHAR(160) NOT NULL,
    description TEXT,
    status VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uk_missions_slug UNIQUE (slug),
    CONSTRAINT chk_missions_status CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED'))
);

CREATE INDEX ix_missions_community_id ON missions (community_id);
