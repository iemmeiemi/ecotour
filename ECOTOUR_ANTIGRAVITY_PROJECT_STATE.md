# ECOTOUR ALPHA — ANTIGRAVITY PROJECT STATE

## 1. Executive Summary
The ECOTOUR ALPHA project currently exhibits a robust, domain-aligned backend implementation that closely adheres to the requested constraints. However, the frontend is heavily reliant on hardcoded mock data, creating a significant integration gap. The core domain model—separating Communities, Missions, Experiences, and Occurrences—is accurately represented in the database and API. The primary focus for immediate work should be closing the FE-BE integration gap and resolving missing data fields like location.

## 2. Repository Structure
- **Root**: Standard Gradle wrapper and Docker Compose setup.
- **Backend**: `src/main/java/com/ecotour` and `src/main/resources/db/migration`.
- **Frontend**: `web/` containing a Next.js App Router project written in TypeScript.

## 3. Backend Architecture
- **Tech Stack**: Java 21, Spring Boot, PostgreSQL, Flyway, Spring Security, JUnit, Testcontainers.
- **Pattern**: Pragmatic Modular Monolith.
- **Modules**: `booking`, `catalog`, `community`, `identity`, `impact`, `participation`, `qr`, `shared`, `config`. 
- **Notes**: Strict adherence to the requested architecture with no speculative microservices, Kafka, or Event Sourcing.

## 4. Frontend Architecture
- **Tech Stack**: Next.js App Router, Tailwind CSS, TypeScript.
- **State**: The UI is beautifully structured but entirely disconnected from the real backend.
- **Data Source**: Almost all data flows from `web/lib/mock-data.ts`. 

## 5. Database State
- **Migrations**: Up to `V16__qr_codes.sql`.
- **Schema Alignment**: Excellent. The schema reflects the exact required constraints.
- **Notable Migrations**: 
  - `V14__seed_huong_phung.sql` provides the seed scenario.
  - `V15__availability_and_occurrences.sql` correctly remodels availability from a generic schedule to `Rules -> Slots -> Occurrences` and fixes the `default_slot_capacity` contradiction.
  - `V16__qr_codes.sql` correctly implements the QR verification semantics without making it a generic domain.

## 6. Domain Model
- **Community**: Real local communities (e.g., Hướng Phùng).
- **Mission**: Belongs to 1 Community. Can be hosted or self-guided.
- **Experience**: Belongs to 1 Mission, 1 Host. Has `default_slot_capacity`.
- **Scheduling**: Experiences have Availability Rules, which generate concrete Schedule Occurrences.
- **Booking**: Targets a concrete `ScheduleOccurrence`, snapshots commercial values (`unit_price`, `discount_amount`, `total_amount`).
- **Participation & Verification**: Separate from Booking, supports both Hosted (with booking) and Self-Guided (without booking).
- **QR**: Distinct entity tied to Experience/Mission with precise scan states.

## 7. API Inventory
Standard REST endpoints exist across all domains:
- `/api/communities`
- `/api/missions`
- `/api/experiences`
- `/api/occurrences`
- `/api/bookings`
- `/api/participations` and `/api/participations/{id}/verifications`
- `/api/impacts`
- `/api/qr-codes` (Admin) and `/api/experiences/{id}/qr-codes` (Host)
- `/api/qr-codes/scans`
- `/api/auth/register`, `/api/auth/login`, `/api/auth/google`, `/api/me`

## 8. FE-BE Integration State
**BLOCKED / HIGHLY DISCONNECTED.**
- The frontend API client (`web/lib/ecotour-api.ts`) only defines types for QR codes.
- The rest of the frontend consumes `mock-data.ts`.
- Replacing `mock-data.ts` with real API calls will require significant DTO mapping and data resolution.

## 9. Location / Map State
**MISSING.**
- **Frontend**: Expects `coordinates`, `mapImageSrc`, `accessNote`, `locationNarrative`, `mapEmbedSrc`, and `meetingPoint`.
- **Backend**: No location fields exist on `Community`, `Mission`, or `Experience` tables.
- **Conclusion**: Location must be properly modeled before full FE-BE integration can occur for these entities.

## 10. Journal / Traveler State
**NOT IMPLEMENTED (As Expected).**
- **Backend**: There are no tables for `journals`, `saved_missions`, or `intended_experiences`. History can be derived from Bookings and Participations.
- **Conclusion**: Matches MVP non-goals. Do not build this unless explicitly requested.

## 11. QR / Verification State
**FULLY IMPLEMENTED (Backend).**
- QR codes support `LIMITED_USE` and `PERMANENT`.
- QR scan API handles all requested validation states (`SUCCESS`, `INVALID`, `EXPIRED`, `SCAN_LIMIT_REACHED`, `INACTIVE`, `MISSION_MISMATCH`, `PENDING_ADDITIONAL_VERIFICATION`).
- Tied closely to `MissionParticipation` and `MissionVerification`.

## 12. Implemented Features
- User Auth (Local + Google)
- Core Catalog (Community, Mission, Experience)
- Scheduling Engine (Rules -> Occurrences)
- Bookings (with historical pricing snapshots)
- Participations & Verifications
- QR Code Management & Scanning
- Flyway Migrations & Hướng Phùng Seed Data

## 13. Partial Features
- Frontend pages exist but need wiring to the real backend.

## 14. Missing Features
- Real location/map data persistence.
- "Eco Passport" and "Community Evolution" dynamic data aggregations (currently mocked).

## 15. Mock / Placeholder Data
- Extensive usage in `web/lib/mock-data.ts`. Everything from categories, communities, missions, experiences, reviews, impact evidence, history, and evolution milestones is mocked.

## 16. Contract Mismatches
- **Location Fields**: Frontend expects rich location data; Backend has none.
- **Aggregations**: Frontend expects `familyCount`, `activeMissions` on Community; these will need to be calculated or stored.

## 17. Critical Contradictions
- None currently exist in the codebase. An earlier issue where `experiences` used `capacity_per_day` was successfully corrected to `default_slot_capacity` in `V15__availability_and_occurrences.sql`.

## 18. Open Decisions
- **Location Ownership**: Who owns the location? Is it a single lat/long per Community, or does each Experience have a distinct meeting point? How should map embed URLs be handled?
- **Community Aggregations**: Should `familyCount` and `activeMissions` be derived on the fly, cached, or manually managed?

## 19. Recommended Next Actions
1. **Resolve Location Ownership**: Ask the Product Owner (USER) where location data belongs (Community vs. Mission vs. Experience).
2. **Schema Update**: Implement the approved location fields in a new Flyway migration.
3. **FE-BE Integration**: Systematically replace `mock-data.ts` entities with real API calls, starting with `Community` and `Mission`.
