CREATE TABLE mission_participations (
    id UUID PRIMARY KEY,
    user_id UUID NOT NULL REFERENCES users (id),
    mission_id UUID NOT NULL REFERENCES missions (id),
    booking_id UUID REFERENCES bookings (id),
    participation_type VARCHAR(32) NOT NULL,
    status VARCHAR(32) NOT NULL,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT chk_mission_participations_type CHECK (
        participation_type IN ('HOSTED', 'SELF_GUIDED')
    ),
    CONSTRAINT chk_mission_participations_status CHECK (
        status IN ('STARTED', 'IN_PROGRESS', 'COMPLETED')
    ),
    CONSTRAINT chk_mission_participations_booking CHECK (
        (participation_type = 'SELF_GUIDED' AND booking_id IS NULL)
        OR (participation_type = 'HOSTED' AND booking_id IS NOT NULL)
    ),
    CONSTRAINT chk_mission_participations_completed CHECK (
        status <> 'COMPLETED' OR completed_at IS NOT NULL
    )
);

CREATE INDEX ix_mission_participations_user_mission
    ON mission_participations (user_id, mission_id);
CREATE INDEX ix_mission_participations_booking_id
    ON mission_participations (booking_id);
