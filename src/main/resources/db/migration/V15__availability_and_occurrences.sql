-- Replace Experience → Schedule → Booking with Availability Rule → Slot Template → Occurrence → Booking.
-- Do not rewrite V1–V14; those are already applied.

ALTER TABLE experiences
    ADD COLUMN default_slot_capacity INT;

UPDATE experiences
SET default_slot_capacity = capacity_per_day
WHERE default_slot_capacity IS NULL;

ALTER TABLE experiences
    ALTER COLUMN default_slot_capacity SET NOT NULL;

ALTER TABLE experiences
    ADD CONSTRAINT chk_experiences_default_slot_capacity CHECK (default_slot_capacity > 0);

ALTER TABLE experiences
    DROP CONSTRAINT chk_experiences_capacity_per_day;

ALTER TABLE experiences
    DROP COLUMN capacity_per_day;

ALTER TABLE missions
    ADD COLUMN mission_type VARCHAR(64);

ALTER TABLE missions
    ADD COLUMN verification_type VARCHAR(32);

CREATE TABLE experience_availability_rules (
    id UUID PRIMARY KEY,
    experience_id UUID NOT NULL REFERENCES experiences (id),
    mode VARCHAR(32) NOT NULL,
    start_date DATE,
    end_date DATE,
    weekdays JSONB,
    specific_dates JSONB,
    status VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT chk_availability_rules_mode CHECK (mode IN ('RECURRING', 'SPECIFIC_DATES')),
    CONSTRAINT chk_availability_rules_status CHECK (status IN ('ACTIVE', 'INACTIVE'))
);

CREATE INDEX ix_availability_rules_experience_id
    ON experience_availability_rules (experience_id);

CREATE TABLE experience_availability_slots (
    id UUID PRIMARY KEY,
    availability_rule_id UUID NOT NULL REFERENCES experience_availability_rules (id),
    start_time TIME NOT NULL,
    end_time TIME NOT NULL,
    status VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT chk_availability_slots_window CHECK (end_time > start_time),
    CONSTRAINT chk_availability_slots_status CHECK (status IN ('ACTIVE', 'INACTIVE'))
);

CREATE INDEX ix_availability_slots_rule_id
    ON experience_availability_slots (availability_rule_id);

CREATE TABLE experience_schedule_occurrences (
    id UUID PRIMARY KEY,
    experience_id UUID NOT NULL REFERENCES experiences (id),
    availability_rule_id UUID REFERENCES experience_availability_rules (id),
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ NOT NULL,
    capacity INT NOT NULL,
    status VARCHAR(32) NOT NULL,
    created_at TIMESTAMPTZ NOT NULL,
    updated_at TIMESTAMPTZ NOT NULL,
    CONSTRAINT chk_schedule_occurrences_window CHECK (ends_at > starts_at),
    CONSTRAINT chk_schedule_occurrences_capacity CHECK (capacity > 0),
    CONSTRAINT chk_schedule_occurrences_status CHECK (
        status IN ('AVAILABLE', 'FULL', 'CANCELLED', 'COMPLETED')
    )
);

CREATE INDEX ix_schedule_occurrences_experience_starts
    ON experience_schedule_occurrences (experience_id, starts_at);

CREATE INDEX ix_schedule_occurrences_rule_id
    ON experience_schedule_occurrences (availability_rule_id);

ALTER TABLE bookings
    ADD COLUMN experience_schedule_occurrence_id UUID REFERENCES experience_schedule_occurrences (id);

DELETE FROM mission_verifications;
DELETE FROM impacts;
DELETE FROM mission_participations WHERE booking_id IS NOT NULL;
DELETE FROM bookings;

ALTER TABLE bookings
    DROP CONSTRAINT IF EXISTS bookings_experience_schedule_id_fkey;

ALTER TABLE bookings
    DROP COLUMN experience_schedule_id;

ALTER TABLE bookings
    ALTER COLUMN experience_schedule_occurrence_id SET NOT NULL;

CREATE INDEX ix_bookings_experience_schedule_occurrence_id
    ON bookings (experience_schedule_occurrence_id);

DROP TABLE experience_schedules;

-- Hướng Phùng seed: recurring Sat/Sun, morning + afternoon, one weekend of occurrences.
INSERT INTO experience_availability_rules (
    id, experience_id, mode, start_date, end_date, weekdays, specific_dates,
    status, created_at, updated_at
) VALUES (
    'a7777777-7777-4777-8777-777777777777',
    'e5555555-5555-4555-8555-555555555555',
    'RECURRING',
    DATE '2026-09-05',
    DATE '2026-09-20',
    '["SATURDAY", "SUNDAY"]'::jsonb,
    NULL,
    'ACTIVE',
    TIMESTAMPTZ '2026-08-26 00:00:00+00',
    TIMESTAMPTZ '2026-08-26 00:00:00+00'
);

INSERT INTO experience_availability_slots (
    id, availability_rule_id, start_time, end_time, status, created_at, updated_at
) VALUES (
    'a8888888-8888-4888-8888-888888888888',
    'a7777777-7777-4777-8777-777777777777',
    TIME '08:00',
    TIME '10:00',
    'ACTIVE',
    TIMESTAMPTZ '2026-08-26 00:00:00+00',
    TIMESTAMPTZ '2026-08-26 00:00:00+00'
), (
    'a9999999-9999-4999-8999-999999999999',
    'a7777777-7777-4777-8777-777777777777',
    TIME '14:00',
    TIME '16:00',
    'ACTIVE',
    TIMESTAMPTZ '2026-08-26 00:00:00+00',
    TIMESTAMPTZ '2026-08-26 00:00:00+00'
);

INSERT INTO experience_schedule_occurrences (
    id, experience_id, availability_rule_id, starts_at, ends_at, capacity, status,
    created_at, updated_at
) VALUES
    (
        'f6666666-6666-4666-8666-666666666666',
        'e5555555-5555-4555-8555-555555555555',
        'a7777777-7777-4777-8777-777777777777',
        TIMESTAMPTZ '2026-09-05 08:00:00+07',
        TIMESTAMPTZ '2026-09-05 10:00:00+07',
        6,
        'AVAILABLE',
        TIMESTAMPTZ '2026-08-26 00:00:00+00',
        TIMESTAMPTZ '2026-08-26 00:00:00+00'
    ),
    (
        'f6666666-6666-4666-8666-666666666667',
        'e5555555-5555-4555-8555-555555555555',
        'a7777777-7777-4777-8777-777777777777',
        TIMESTAMPTZ '2026-09-05 14:00:00+07',
        TIMESTAMPTZ '2026-09-05 16:00:00+07',
        6,
        'AVAILABLE',
        TIMESTAMPTZ '2026-08-26 00:00:00+00',
        TIMESTAMPTZ '2026-08-26 00:00:00+00'
    ),
    (
        'f6666666-6666-4666-8666-666666666668',
        'e5555555-5555-4555-8555-555555555555',
        'a7777777-7777-4777-8777-777777777777',
        TIMESTAMPTZ '2026-09-06 08:00:00+07',
        TIMESTAMPTZ '2026-09-06 10:00:00+07',
        6,
        'AVAILABLE',
        TIMESTAMPTZ '2026-08-26 00:00:00+00',
        TIMESTAMPTZ '2026-08-26 00:00:00+00'
    ),
    (
        'f6666666-6666-4666-8666-666666666669',
        'e5555555-5555-4555-8555-555555555555',
        'a7777777-7777-4777-8777-777777777777',
        TIMESTAMPTZ '2026-09-06 14:00:00+07',
        TIMESTAMPTZ '2026-09-06 16:00:00+07',
        6,
        'AVAILABLE',
        TIMESTAMPTZ '2026-08-26 00:00:00+00',
        TIMESTAMPTZ '2026-08-26 00:00:00+00'
    );
