# Journal, Mission and Experience Screen Batch

Date: 2026-09-15. This report supersedes overlapping screen statuses in
`SCREEN-STATUS.md`; it does not re-certify all earlier mobile work.

## Follow-up: Experience Detail and month calendar

Re-read Figma node `190:843` following the visual mismatch report. The earlier
screen reused broad spacing/typography defaults, a solid image overlay and large
secondary actions; its schedule used date chips rather than the requested calendar.

- Rebuilt the hero overlay, duration/price pair, compact Spot and Host rows,
  ruled section headings, inclusions, preparation, schedule tool, reviews and
  sticky booking action using Inter and Source Serif 4 sizes from the reference.
- Hero minimum height is 292.5dp, heading 24/30; body copy 12/19.5; section
  headings 16/24. Header actions are 44dp, secondary actions 34dp, checkout
  action 48dp. The unselected total uses 14/20 to avoid an oversized footer.
- Reused HeaderBar, Button, IconButton, RemotePhoto, LocationMap and
  StickyActionBar. HeaderBar's new optional action size leaves existing defaults
  unchanged. MonthCalendar is a shared date-only primitive; ExperienceSchedule
  owns the Experience-specific date/time/guest rules. No new dependencies.
- Calendar uses a stable Monday-first, six-week/seven-column grid, month
  navigation, localized accessible date labels and marked available dates.
  Only dates with actual future AVAILABLE occurrences can be selected. Full,
  cancelled, past or unscheduled dates cannot be selected. All service timestamps
  map to Asia/Ho_Chi_Minh before calendar-only UTC arithmetic.
- Choosing a different day clears the previous occurrence, preserves guest
  quantity and requires a time selection. A smaller-capacity new occurrence does
  not silently reduce quantity. Existing price/availability refresh, checkout
  parameters, login return and duplicate-submit protection remain in place.
- Real API failure never substitutes sample dates or a successful booking.
  Capacity means total group capacity, not remaining seats. No simulated
  verification, ratings, Buddy price, hold or payment was added.
- Photos remain remote URLs, including the Figma coffee-harvest hero asset.
  Host/Spot enrichment, inclusions, preparation, area and reviews still use the
  existing centralized development adapter and compact Sample labels. Real
  title, description, price and schedules remain API-backed.
- Differences retained deliberately: actual API content rather than the
  reference's fictional prices/dates; month calendar instead of day chips per
  the user's request; 8dp framed-tool radii follow repository guidance; no fake
  verified/rating badges. Google Maps still has no Embed key/URL or confirmed
  meeting coordinates, so its honest unavailable/external-map state remains.
- Read-only API check on 2026-09-15 returned four occurrences for the seed
  Experience, all on September 5-6, 2026. These are past, so the current device
  correctly has no bookable date. Future backend-managed occurrences are needed
  for a real selection/checkout test; no DB/BE/API-origin changes were made.
- Device: updated top layout and remote photo confirmed on connected Xiaomi
  23106RN0DA (720px, 2px/dp). Screenshot: ignored
  `artifacts/experience/top-updated.png`. UI hierarchy measured Spot/Host buttons
  at 68px/34dp and back action at 88px/44dp; hero is 585px/292.5dp. The footer
  placeholder was subsequently compacted and re-captured. The floating gear is
  Expo's development menu, not product UI. No native rebuild or Metro restart.
- Follow-up at 23:05 after the user manually scrolled: the full month calendar
  is visually confirmed on the same device, with seven aligned columns, all six
  weeks visible, readable date labels and no overlap with the sticky action bar.
  Evidence: ignored `artifacts/experience/calendar-device.png` and
  `calendar-device.xml`. Native bounds show date cells at 84x88px (42x44dp),
  month arrows at 88x88px (44x44dp), and retry at 88px/44dp high. The hierarchy
  confirms all displayed dates, both month arrows and Continue booking disabled
  for this no-future-occurrences state. No code or connection settings changed
  during this follow-up. Selected/available dates and time selection still need
  future API occurrences for physical testing; large-text and lower page sections
  remain visually unverified. Automated tests are not a physical booking test.
- TypeScript, lint, 17 suites / 109 tests and Android/iOS JavaScript export passed;
  export used `--no-bytecode` into `.expo/experience-layout-export`, not a release
  native build. One intermediate run while other checks were active exceeded
  Jest's 5-second limit in an existing selection test (108/109 passed). A full
  isolated rerun passed all 109 in 17.6 seconds without timeout changes or skips.
  Coverage includes leap years/year rollover, availability/month bounds,
  date-before-time selection, quantity preservation, reduced-capacity recovery,
  past-only API schedules, image failure and existing revalidation/checkout flows.
  `git diff --check` passed with only the pre-existing backend YAML CRLF warning.

## Follow-up: Explore sizing correction

Re-read Figma node `170:2103` after the reported oversized controls:

- Search, filter, notification and itinerary controls now use 44px minimums;
  interest chips and View all use 34px minimums with 5px vertical hit slop.
  Explicit padding/line heights prevent inherited 48px defaults from winning.
- Filter is a dark circular 44x44 action; notification has the designed light
  circular border. Location text is Inter Medium 14/24. Default interests are
  Coffee, Nature, Culture and the plus control; more choices remain available.
- Explore's section gap is 14 rather than 24, with grouped search controls.
  Mission photos use the 117x117 reference box and titles Source Serif 4 Medium
  16/20 (the already-installed 500 font is now loaded). Copy is Inter 11/16.
- Communities is restored below Tours using published API records and actual
  published Mission counts. Photos remain explicitly sample-backed; family
  counts, XP, participant modes and Tour inventory are not fabricated.
- `CommunityPreview` was extracted from Community Detail and reused on Explore.
  Default shared Button/Journey/Heading styles elsewhere are unchanged; Explore
  opts into compact variants. Error retry and selector buttons also use compact
  sizing. The two-line location header (56) and scan action (56) retain their
  distinct Figma dimensions rather than shrinking every control indiscriminately.
- Cards can grow for scaled text; no fixed height clips button labels. Known
  photo URLs remain remote. Journey images retain 175x112 boxes and Community
  images 178x112, with cover leaves constrained by their containers.
- TypeScript, lint and 16 suites / 102 tests passed. Android/iOS JavaScript
  export passed (`--no-bytecode`, `.expo/explore-layout-export`). New coverage
  checks compact control styles plus search/clear/interests, itinerary navigation,
  real Community counts/navigation and independent error/retry behavior.
- Follow-up physical-device check: the connected Xiaomi initially displayed an
  older Explore bundle (Food in the first row, wrapped plus, large Explore
  communities action). Restarting only Metro 8081 with a clear cache and reopening
  the same development-client URL delivered the updated screen. Metro 8082,
  backend/API settings and USB forwarding were left unchanged; no APK was installed.
- The updated top of Explore is now visually confirmed on the 720px-wide device,
  density 320 (2 pixels per dp), system font scale 1.0. Android UI hierarchy
  bounds confirm Search, Filter, notification and View Itinerary at 88px/44dp
  high; Coffee and More interests are 68px/34dp high. The plus stays on the first
  row and the remote Journey image renders. Evidence is in ignored local
  `artifacts/explore/explore-current.png` and `explore-current.xml`.
- ADB input taps were rejected with `INJECT_EVENTS`; no permissions were changed.
  Full physical-device interaction, below-fold Communities and large-text visual
  verification remain pending. Jest interaction coverage is not a substitute for
  those device checks.

## Authorized scope

Existing Expo 57 / React Native 0.86 / Expo Router stack retained. No backend,
database, authentication/session duration, API origin, ADB or firewall changes
were made for this screen batch. Existing unrelated work was preserved.

Figma file: `vYnZWrsPfBt9CeLEg29bsY`. Design context and screenshots were read
for all six nodes. Photos use remote asset URLs, not downloaded images or
full-screen screenshots.

| Figma node | Screen / route | Implementation |
| --- | --- | --- |
| 170:1694 | Journal `/` | Compact horizontal Journey recommendations from real collections; View Itinerary uses the real collection ID; real profile identity; marked sample weather/journal; mock-off hides those samples. |
| 171:3289 | Collection Detail `/collections/[id]` | Corrected Inter and Source Serif 4 families, weights and sizes; native Share; remote reference photos; Tour CTA explicitly disabled. The previous Private Tour sample is still a preview, not an integrated Tour. |
| 170:2103 | Explore `/explore` | Updated shared Journey presentation, horizontal interests, community selector/filter entry and community details navigation. API search and existing View all routes retained. Interests remain keyword shortcuts, not a backend category taxonomy. |
| 170:1548 | Mission Detail `/missions/[id]` | Hero, expandable introduction/story, terrain/map, community detail link, self-guided sheet and Choose Host destination; loading/error/retry/unavailable states. |
| 170:2735 | Choose a Host `/missions/[id]/experiences` | Published Experiences belonging to this Mission only; actual prices and upcoming schedules; marked sample host/photo; selection opens Experience Detail without booking. |
| 190:843 | Experience Detail `/experiences/[id]` | Updated detail layout, schedule/day selection, guest quantity, refreshed estimate, sample host/Spot links, inclusions/preparation/reviews, reusable map and checkout integration. UI and sample copy follow English/Vietnamese preference. |

## Real API and sample boundaries

| Content | Source |
| --- | --- |
| Signed-in Journal identity | Existing `GET /api/v1/me` flow |
| Journeys and their Mission counts | `GET /api/v1/collections`, `GET /api/v1/collections/{id}/missions`; published relationships only |
| Mission and community identity/description | `GET /api/v1/missions/{id}`, `GET /api/v1/communities/{id}` |
| Explore lists/search relationships | Existing public communities, collections, missions and collection-mission endpoints |
| Hosted Experience choices | `GET /api/v1/experiences?missionId={id}`, exact Mission membership and PUBLISHED filter |
| Experience price/currency/title/description | `GET /api/v1/experiences/{id}` |
| Dates/times/capacity/status | `GET /api/v1/schedule-occurrences?experienceId={id}`, `GET /api/v1/schedule-occurrences/{id}` |
| Final direct booking | Existing real `POST /api/v1/schedule-occurrences/{id}/bookings` adapter, after revalidation; no payment integration |
| Photos, extended Mission story, host identity/profile, Spot relationship, inclusions, preparation, reviews, area search | Marked samples in replaceable `MissionContentAdapter` and existing shared catalog/community adapters |
| Weather and Journal entries | Existing traveler content adapter, marked mock; hidden when discovery mock mode is off |

The shared development switch is `EXPO_PUBLIC_DISCOVERY_CONTENT_MODE=mock|none`
in `src/config/discovery-content.ts`. New enrichment is also disabled outside
development. `none` keeps real catalog records and exposes missing-content
states. Unknown IDs/slugs do not inherit another Experience's samples. Real API
failure never becomes mock booking, availability or success.

Missing contracts: media URLs, extended Mission/Experience content, public host
profiles, Spot catalog and Experience links, exact meeting coordinates,
reviews, Journal/weather, bookmarks, and localized backend text. New sample
records share the same host/Spot IDs across their linked screens. Existing
legacy Collection/Spot/Buddy previews and Profile extras still need a separate
mock-configuration migration; this batch does not claim they are production data.

Backend titles/descriptions are displayed verbatim because multilingual fields
do not exist. Only UI and supplemental sample text can currently be switched
between English and Vietnamese. Prices retain the server currency; changing
display preferences does not invent exchange rates. Dates use
`Asia/Ho_Chi_Minh`; Experience, Host and checkout price rows use locale formatting.

## Booking and navigation behavior

- Mission -> Choose Host -> Experience -> Checkout uses stack navigation. Back
  returns to the prior screen; a directly opened Host list falls back to its
  Mission. Existing double-back exit remains restricted to main routes.
- Self-guided guidance does not create a booking, participation or completion.
  Its QR action sends guests through login with `next=/scan`; verification remains
  owned by the existing scanner/backend flow.
- Users select an existing ScheduleOccurrence. No silent substitution occurs if
  their selected occurrence disappears. Login retains occurrence and quantity.
- A shared query refreshes Experience and occurrence when selection changes and
  immediately before continuing/submitting. A changed price requires another
  explicit review; double submissions are locked.
- `capacity` is total group capacity, not remaining seats. There is no dedicated
  availability/quote endpoint; displayed totals are estimates based on refreshed
  catalog prices. The booking backend makes the final availability decision and
  creates its authoritative price snapshot.
- After an uncertain booking POST (network/timeout/server/contract error), the
  current checkout blocks resubmission and links to My Bookings. It does not
  claim failure or take a payment. This lock is local to the mounted checkout;
  cross-restart reconciliation/idempotent booking requires a backend contract.
- No Tour holds, Buddy add-on charges, fees, impact scores, refund deadlines or
  completion status are fabricated. Tour DB v3, bookmarks and notifications
  remain deferred. Image failure never changes booking/verification state.

## Shared components and behavior

- Existing `Button`, `AppText`, `Feedback`, `Loading`, `HeaderBar`, `IconButton`,
  `SelectableRow`, `StickyActionBar`, `TravelerShell`, theme and Query provider reused.
- `JourneyPreview` / `DiscoveryRail`: Journal, Explore and Community Detail.
- `RemotePhoto`: stable image box and failure state across Journey, Mission,
  Host and Experience presentations.
- `ExpandableCopy`: Mission introduction and extended story, independently expandable.
- `LocationMap`: Mission terrain and Experience meeting-area sections.
- `useExperienceSelection` and pure schedule helpers: Experience and Checkout;
  business validation stays outside generic visual components.
- Shared text defaults to Inter. Headers use Source Serif 4; HeaderBar allows
  wrapping and a two-icon action area instead of a fixed narrow trailing box.

## Google Maps setup and remaining blocker

`react-native-webview` 13.16.1 was installed using the existing Expo version.
The component embeds Google Maps, disables geolocation access, uses HTTPS, and
has loading/error/retry/external-open states. It does not request GPS permission.

Live embedding has NOT been verified: no Embed key/share URL was provided, and
the installed development client has not been rebuilt with WebView. Until then
it shows an unavailable state and an external Google Maps action. A sample area
is explicitly not a confirmed meeting point.

Configure either of these using `.env.local` (do not change the working API URL):

1. `EXPO_PUBLIC_GOOGLE_MAPS_EMBED_KEY` for Maps Embed API, together with
   `EXPO_PUBLIC_MAPS_EMBED_ORIGIN` for the approved HTTPS WebView base origin and
   matching referrer restrictions. This is NOT the Google Sign-in client ID or
   an OAuth secret. Public app config is visible in the shipped bundle.
2. `EXPO_PUBLIC_HUONG_PHUNG_MAP_EMBED_URL`, the iframe `src` from Google Maps
   Share > Embed for the sample Huong Phung area only. Other locations never
   reuse that URL. This alternative cannot provide arbitrary real meeting points.

After configuration, build the Android development client once to link WebView:

```powershell
cd mobile
npm.cmd run android -- --device --no-bundler
```

This selects an attached device and builds/installs the app, leaving the existing
Metro server alone. Reload is not enough after adding a native dependency.
If environment values change, Metro must be restarted to include them. USB
forwarding and API connectivity instructions remain in `README.md` and `../RUNNING.md`.
On iOS, build with the existing `npm run ios` workflow on macOS/Xcode.

References: [Expo SDK 57 WebView](https://docs.expo.dev/versions/v57.0.0/sdk/webview/)
and [Google Maps embedding requirements](https://developers.google.com/maps/documentation/embed/embedding-map).

## Design assumptions and asset geometry

- Figma image-fill URLs are temporary (approximately seven days); production
  needs stable media/CDN URLs. No new image bytes were downloaded in this batch.
- Journey outer width 175, image height 112, body padding 10; image leaf fills
  its constrained box using cover. Title Source Serif 4 Bold 13/28, body Inter 11/20.
- Mission hero minimum height 260, horizontal inset 20 for copy; title 24/32,
  section heading 22/28. Hero may grow for larger text. Path controls have a
  48 minimum height and can grow; their Figma reference height was 56.
- Host cards have full available width with image height 192 and 16px body padding;
  heading Source Serif 4 SemiBold 24/32, price 22/28.
- Experience hero minimum height 292 (reference 292.5); title 24/30, section
  heading 18/24, body Inter 12/20. Leaf fills the constrained hero with cover.
- Collection hero height 220; Mission card image 165; Tour preview image 175.
  Header 16/24, page title 28/34 Bold, card title 19/26.13 SemiBold, body 12/21.13,
  tabs 12/22.5 and CTA 13/19.5. Letter spacing is zero for adjusted styles.
- Embedded map uses a full-width 220px-high box rather than the Experience
  design's 128px image: Google Embed requires at least 200px in each dimension.
- Lucide glyphs match available project icons. Backend only has one seeded
  hosted Experience, so the design's second Host is not fabricated as bookable.
- Explicit dimensions and wrapping were reviewed in code, but pixel comparison
  and larger-text layouts on physical devices remain unverified.

## Checks and limitations

- `npm.cmd run typecheck`: passed.
- `npm.cmd run lint`: passed. Added `.expo/**` to generated-output exclusions
  after the first post-export lint mistakenly scanned the generated JS bundles.
- `npm.cmd test -- --silent`: 16 suites / 98 tests passed.
- Android and iOS JavaScript export passed with
  `node node_modules/expo/bin/cli export --platform android --platform ios --no-bytecode --max-workers 2 --output-dir .expo/screen-batch-export`.
  This checks module bundling; it is not a Hermes-bytecode, native or store build.
- Added behavior coverage for selection/quantity refresh, price changes,
  failed revalidation, precise login return, removed schedules, duplicate/uncertain
  booking requests, Mission membership, self-guided login return, real Journal
  navigation, mock-off, locale/currency, image failure and Maps recovery.
- Read-only local API checks returned HTTP 200 for collections (1), missions (1),
  scoped Experiences (1) and the seeded Experience's occurrences (4). Tests use
  mocked writes; no real booking/payment/verification was created during checks.
- `git diff --check` passed; an existing backend YAML line-ending warning is
  unrelated to this batch and the file was not edited here.
- No new physical-device install, native Share/Maps test, Android back-gesture
  test or iOS native build was performed. These are not implied by Jest/export.
- Environment Node 22.12.0 is below the repo's minimum 22.13.0. Install reported
  14 moderate audit findings; no broad upgrade or forced audit fix was applied.

## Remaining review items

Previous Journal itinerary/rail issues are addressed here. Mission self-guided
login return is addressed for this new path; other legacy scanner entry paths
are not re-certified. Broader discovery results filters/index-based sample
metadata, older catalog previews and legacy localization remain as documented
in `SCREEN-STATUS.md`. Tour implementation waits for backend authorization.
