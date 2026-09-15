# Mobile Screen Implementation and Review

Latest batch: [Journal, Mission, Host and Experience updates](SCREEN-BATCH-2026-09-15.md).
That report supersedes overlapping Journal/Explore/font statuses and records
Maps configuration, real APIs, mock boundaries and current checks. The report
below is retained as the earlier review; its unresolved broader findings still apply.

Updated: 2026-09-15. This report covers the two most recent Figma batches and the review immediately before this implementation. Earlier authentication/booking work is not re-certified by this report.

## Scope and authorization

- Implement the updated Explore home and Community Detail states using the existing Expo 57 / React Native stack.
- Keep the previous review's broader fixes pending unless required to connect this batch.
- Tour belongs to DB v3 and is deferred by the owner. No backend or database changes were made in this batch.
- Keep images as remote asset URLs; do not download them into the repository.

## Screen inventory

Figma file: `vYnZWrsPfBt9CeLEg29bsY`.

| Node | Screen | Current status |
| --- | --- | --- |
| 170:1694 | Journal | Existing implementation retained. Recommendation layout and itinerary actions still need the reviewed changes. |
| 170:2103 | Explore home | Updated in this batch: remote images, horizontal Journey rail, Mission cards, View all, community selector and Community Detail entry. Tour section explicitly unavailable. |
| 210:1172 | Collections results | Existing layout retained, now reachable through View all at `/discover?tab=collections`. Community-scoped collections use real mission relationships. Other reviewed problems remain. |
| 210:298 | Communities results | Existing layout retained; cards now open `/communities/[id]`. |
| 210:127 | Missions results | Existing layout retained; View all passes keyword and selected community. |
| 173:7343 | Community Detail, populated | Added: API identity/story, missions, related collections, other communities, sample supplemental content, expandable sections, share and Maps. |
| 217:1627 | Community Detail, empty missions | Added as a state of the same route, shown only after a successful mission response with no published matches. |
| 173:7887 | Community Detail, load error | Added as a state of the same route with retry and Back to Explore. Unsupported offline storage claims and field notes are deliberately omitted. |

## Navigation and interactions

- Explore lives at `/explore`; View all pushes `/discover` with `tab`, `q`, and `communityId` parameters. The home remains in the stack with its local selections.
- Community cards push `/communities/[id]`; missions, itineraries and spots open their existing detail routes.
- Android fallback routes for Community Detail and discovery results lead to Explore. Only existing main routes retain the double-back exit behavior.
- Community Detail renders independent loading/error states for its main record, missions, collection relationships and other communities. A failed mission request is never displayed as a successful empty list.
- Read more/less, See more/less, travel accordions, native share, map launch and retry work. Share uses an app deep link, not a newly published web page.
- Maps opens a Google Maps search for the sample community area, not a verified coordinate or meeting point.
- Save community is disabled: no bookmarks/Passport storage contract has been approved. Notifications and advanced filters on the new home are disabled.

## API versus sample data

| Content | Source and mapping |
| --- | --- |
| Community identity, slug, description, publication status | `GET /api/v1/communities/{id}` |
| Community lists and other communities | `GET /api/v1/communities`, published records only in new views |
| Community missions | `GET /api/v1/missions`, filtered by exact `communityId` and `PUBLISHED` |
| Journeys | `GET /api/v1/collections` |
| Related journeys and mission counts | `GET /api/v1/collections/{id}/missions`; match actual published mission IDs, count unique IDs |
| Photos for new cards | Figma image-fill URLs keyed by known slug, marked Sample photo; unknown records get a stable unavailable-photo state |
| Community cultural details, regional label, travel guidance, illustrative map | Replaceable `DiscoveryContentAdapter`, marked sample; currently only `huong-phung` has enrichment |
| Ms. Lan's Coffee Garden | Centralized sample Spot record shared by Community Detail and the existing Spot detail screen; no invented bookable Experience IDs |
| Tour, availability, prices, payments | Not implemented by this batch; DB v3/backend authorization is pending |

Configuration: `EXPO_PUBLIC_DISCOVERY_CONTENT_MODE=mock` or `none`, composed in `src/config/discovery-content.ts`. New supplemental mocks are disabled in release builds. `none` leaves API entities intact and shows missing-content states. There is no catch-to-mock API fallback.

The older Journal/catalog mocks predate this switch and are not migrated in this batch. Unifying those sources remains pending from the review.

Missing contracts: community media/cultural metadata, seasonal state, travel notes, coordinates, Spot catalog and relationships, mission duration/participation modes, rewards/verified impact, bookmarks and persistent offline content. XP, tree pledges, In Season and Self-guided/With Host badges are omitted in the new views until authoritative data is available. Collection counts use available relationships rather than copying Figma's sample totals.

Remote Figma URLs are temporary. A stable backend/CDN URL source is still needed for production. No image files were downloaded in this batch.

## Reused components

- Existing Button, Feedback, Loading, Icon, IconButton, SourceBadge, TravelerShell and theme tokens.
- New `JourneyPreview`, `DiscoveryMissionCard`, `DiscoveryHeading`, `DiscoveryRail`, and `RemotePhoto`, shared between Explore and Community Detail.
- RemotePhoto preserves the asset container and changes only its contents on image failure. Missing images do not change mission, collection or booking state.
- Images: Journey 175px-wide card with 112px-high image; Mission 88x100px; other community 178px-wide card with 112px image; Spot full width x160px; error hero full width x142px. Community hero grows with its text and has a 220px minimum. Map tiles retain the exported 256x256 geometry inside a clipped 218px-high map region.

## Consolidated pending review

| Priority | Remaining issue | Proposed follow-up |
| --- | --- | --- |
| High | Legacy results attach category, location, XP and counts by list index; sample-image labels understate the mocked fields. | Replace index enrichment with ID/slug mapping, derive supported counts, and centralize mock configuration across older screens. |
| High | Advanced filters are not implemented; legacy results still show inactive All/Region controls and search sample metadata. | Separate keyword, category and region state; use supported data; remove misleading active-filter visuals. |
| High | Journal View Itinerary still opens an unavailable alert. | Connect recommendations to real collection IDs or clearly disabled sample destinations. |
| High | Guest Scan does not carry the intended destination through login. | Pass and validate `next=/scan`; test the complete return flow. |
| Medium | Journal recommendations remain vertically stacked. | Match the approved compact recommendation layout and verify small screens. |
| Medium | Legacy results grids lack the designed overlays/respect section and can wrap unexpectedly near 360px. | Calculate column sizing from available width and text scale; retain domain-specific card metadata. |
| Medium | Legacy results wait on unrelated catalog requests and can mix error and empty states. | Separate loading/error/retry per visible tab; add image failure handling there. |
| Deferred | Tour DB v3 integration and older Collection Private Tour preview. | Review only after backend authorization. Do not infer Tour rules from Experience booking. |
| Deferred | Bookmark/Passport/offline notes and persistent cache in the error design. | Require approved contracts and actual persistence before making offline claims. |
| Production | Temporary image URLs and missing content for unrecognized communities. | Provide stable media URLs and supplemental content endpoints. |

Addressed as necessary for this new batch: Community cards now have a destination; Explore no longer markets Experiences as Tours; the home uses shared compact cards, View all and no duplicate native header. New views use ID relationships and independent states. These improvements do not mean all legacy review findings were fixed.

## Verification

- TypeScript and ESLint passed during implementation.
- Full Jest run: 14 suites / 76 tests passed. After adding two Explore navigation tests, the affected 3 suites / 14 tests also passed (78 tests now in the repository).
- New coverage: published community membership, related collection mapping/counts, explicit mock-off behavior, populated/empty/error states, retry recovery, no fake offline success, image-failure independence, and navigation to real IDs.
- Existing Login/Register tests emit React `act(...)` warnings; the suite passes. Those tests were not changed in this batch.
- Local API smoke checks: community, mission and collection lists returned HTTP 200, each with one record and the expected DTO fields. The seeded Community Detail and collection-mission links also returned HTTP 200, with one published mission link. Metro was already running at `http://localhost:8081` (`/status` reports `packager-status:running`).
- No device build, Hermes export, or physical-device test was run. Native Share/Maps were not exercised on a device in this batch.
- Figma references and explicit asset dimensions were checked. Pixel-level comparison on 320/360/390px screens, larger text, Android back gestures and actual remote asset rendering remain device verification work.
