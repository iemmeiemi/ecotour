CREATE TABLE collections (
    id UUID PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    slug VARCHAR(160) NOT NULL,
    description TEXT,
    status VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT uk_collections_slug UNIQUE (slug),
    CONSTRAINT chk_collections_status CHECK (status IN ('DRAFT', 'PUBLISHED', 'ARCHIVED'))
);
