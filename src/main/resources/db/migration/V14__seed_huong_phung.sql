-- Minimal Hướng Phùng vertical-slice seed. Fixed UUIDs for local/dev reference.

INSERT INTO users (
    id, email, password_hash, display_name, role, status, created_at, updated_at
) VALUES (
    'a1111111-1111-4111-8111-111111111111',
    'lan.host@example.com',
    NULL,
    'Ms. Lan',
    'HOST',
    'ACTIVE',
    TIMESTAMPTZ '2026-08-26 00:00:00+00',
    TIMESTAMPTZ '2026-08-26 00:00:00+00'
);

INSERT INTO communities (
    id, name, slug, description, status, created_at, updated_at
) VALUES (
    'b2222222-2222-4222-8222-222222222222',
    'Hướng Phùng',
    'huong-phung',
    'Residential community in Quảng Trị.',
    'PUBLISHED',
    TIMESTAMPTZ '2026-08-26 00:00:00+00',
    TIMESTAMPTZ '2026-08-26 00:00:00+00'
);

INSERT INTO missions (
    id, community_id, title, slug, description, status, created_at, updated_at
) VALUES (
    'c3333333-3333-4333-8333-333333333333',
    'b2222222-2222-4222-8222-222222222222',
    'Harvest Coffee in Hướng Phùng',
    'harvest-coffee-huong-phung',
    'Harvest coffee with a local family in Hướng Phùng.',
    'PUBLISHED',
    TIMESTAMPTZ '2026-08-26 00:00:00+00',
    TIMESTAMPTZ '2026-08-26 00:00:00+00'
);

INSERT INTO collections (
    id, name, slug, description, status, created_at, updated_at
) VALUES (
    'd4444444-4444-4444-8444-444444444444',
    'Vietnam Coffee Journey',
    'vietnam-coffee-journey',
    'A curated journey through Vietnam coffee communities.',
    'PUBLISHED',
    TIMESTAMPTZ '2026-08-26 00:00:00+00',
    TIMESTAMPTZ '2026-08-26 00:00:00+00'
);

INSERT INTO collection_missions (
    collection_id, mission_id, sort_order, created_at
) VALUES (
    'd4444444-4444-4444-8444-444444444444',
    'c3333333-3333-4333-8333-333333333333',
    1,
    TIMESTAMPTZ '2026-08-26 00:00:00+00'
);

INSERT INTO experiences (
    id, mission_id, host_id, title, description, price, currency,
    capacity_per_day, status, created_at, updated_at
) VALUES (
    'e5555555-5555-4555-8555-555555555555',
    'c3333333-3333-4333-8333-333333333333',
    'a1111111-1111-4111-8111-111111111111',
    'Harvest Coffee with Ms. Lan',
    'Hosted coffee harvest with Ms. Lan.',
    250000.00,
    'VND',
    6,
    'PUBLISHED',
    TIMESTAMPTZ '2026-08-26 00:00:00+00',
    TIMESTAMPTZ '2026-08-26 00:00:00+00'
);

INSERT INTO experience_schedules (
    id, experience_id, starts_at, ends_at, capacity_override, status, created_at, updated_at
) VALUES (
    'f6666666-6666-4666-8666-666666666666',
    'e5555555-5555-4555-8555-555555555555',
    TIMESTAMPTZ '2026-09-15 08:00:00+07',
    TIMESTAMPTZ '2026-09-15 12:00:00+07',
    NULL,
    'SCHEDULED',
    TIMESTAMPTZ '2026-08-26 00:00:00+00',
    TIMESTAMPTZ '2026-08-26 00:00:00+00'
);
