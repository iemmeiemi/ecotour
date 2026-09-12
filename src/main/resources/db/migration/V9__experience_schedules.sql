CREATE TABLE experience_schedules (
    id UUID PRIMARY KEY,
    experience_id UUID NOT NULL REFERENCES experiences (id),
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    capacity_override INT,
    status VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT chk_experience_schedules_window CHECK (ends_at > starts_at),
    CONSTRAINT chk_experience_schedules_capacity_override CHECK (
        capacity_override IS NULL OR capacity_override > 0
    ),
    CONSTRAINT chk_experience_schedules_status CHECK (
        status IN ('SCHEDULED', 'CANCELLED', 'COMPLETED')
    )
);

CREATE INDEX ix_experience_schedules_experience_starts
    ON experience_schedules (experience_id, starts_at);
