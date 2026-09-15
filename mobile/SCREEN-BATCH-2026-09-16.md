# Checkout, Confirmation and Host Credential

Date: 2026-09-16. This report updates only the requested screen batch and its
necessary navigation and map integration. Previous unrelated work remains intact.

## Screens and entry points

| Figma | Implementation | Data |
| --- | --- | --- |
| 171:3903 | Review Booking: existing `/checkout/[experienceId]` restyled; summary photo, schedule/guest sheet, contact form, totals, policy disclosure and sticky action | Real booking flow preserved. Separately authorized sample flow uses `/checkout/sample-coffee-experience?occurrenceId=sample-coffee-sep-22&quantity=2`. |
| 170:2539 | Confirmation `/checkout/confirmation?bookingId=...`: status-led headline, reference, schedule, host, reference map, booking detail/My Bookings/Journal actions | Real status from API; sample IDs load only local sample records. Pending, cancelled and completed are not shown as confirmed. |
| 173:5803 | Host Booking `/host/bookings/sample-host-024`: party, schedule, partial-use credential, progress, contact, show-code sheet and revoke confirmation | Explicitly sample-only. Other IDs show unavailable; no permissions are granted or real credentials issued. |

Profile's My Bookings action now opens the actual screen, even when profile
sample extras are unavailable. My Bookings separates real reservations from
device-local sample records and provides Try sample checkout/View sample host
booking entry points in development mode. Saved sample bookings reopen through
the same confirmation/detail routes, without converting to real bookings.

Experience Detail's Continue booking now offers an explicit sample-checkout
review for the known coffee seed Experience when successful API reads report no
upcoming schedules. The review shows the separate sample date, unit price and
total, preserves guest quantity and requires Open sample checkout before routing.
The real calendar remains API-only; no sample dates are presented as inventory.
Closing the sheet leaves the Experience selection intact. Mock-off, draft,
unknown Experience, fetching and real API errors cannot enable this entry.
An available real schedule continues through the existing real checkout path.
Expired sample schedules and excessive guest counts cannot proceed. Quantities
can be adjusted in checkout's existing schedule sheet, without changing the API.

## Real and simulated behavior

- Real: existing experience, occurrence, signed-in account, booking read/list and
  booking creation endpoints. Checkout still sends only the supported quantity
  payload after availability/price refresh; it neither charges money nor sets a
  Tour hold. Login preserves the occurrence and quantity.
- Real checkout shows account name/email read-only. Phone/note collection,
  guest checkout, online payment, cancellation/rescheduling and legal terms
  contracts are absent. No invented support fee, tax, refund deadline, payment
  success, email delivery or Mission completion claim is displayed.
- The user explicitly selected a separate simulated checkout. Its name, email,
  phone and note form validates required fields, lengths, email structure and
  phone digits. Acknowledgement is required before sample confirmation.
- Sample totals use the centralized sample Experience unit price and quantity,
  with zero fabricated extra fees. Changing date clears the time selection,
  preserves the form and quantity and refreshes the sample quote. Duplicate
  submission is blocked. Sample records/contact are saved in SecureStore on this
  device; the screen asks for test details only. No contact is sent to booking API.
- The sample list keeps the most recent 20 indexed reservations. This is a local
  development preview, not offline booking synchronization or a payment adapter.
- Real booking timeout/network/server/contract ambiguity remains unresolved;
  further submission is blocked and recovery leads to My Bookings. No mock
  success is substituted for a real error.
- Credential sample has an allowance of 5 and 2 accepted uses. Opening/showing
  its non-scannable sample token does not consume/reset uses. Revoke is confirmed
  and stored separately in SecureStore, so reopening/reloading cannot reset it.
  Expired, revoked and exhausted credentials disable show-code. No QR scan,
  named participant verification or Mission completion is fabricated.
- Sample schedules/credential dates are fixed September 22-23, 2026 scenarios,
  not dynamically moved future inventory. They expire against service time.

The one development switch remains `EXPO_PUBLIC_DISCOVERY_CONTENT_MODE=mock|none`
and is disabled in non-development builds. Sample IDs and query/storage keys are
separate from API identities. Central replaceable interfaces are
`BookingPreviewAdapter` and `CredentialAdapter`, not mock branches in API clients.

## Shared code and design decisions

- Reused HeaderBar, Button, Input, Icon/IconButton, RemotePhoto, LocationMap,
  PriceRow, StickyActionBar and ExperienceSchedule/MonthCalendar.
- Extracted feature-level BookingHeading (checkout sections), BookingFact
  (confirmation/detail), BookingSheet (schedule, reference map, credential display
  and revoke dialog), shared booking styles, and useBookingRecord/useBookingAccount.
- Used Inter and Source Serif 4 rather than H07's incidental Liberation fonts or
  the inconsistent Baloo footer. No new dependency was added. Figma stock values
  that conflict with supported behavior were not copied as product facts.
- Checkout photo is the exact remote Figma asset in an 80x80 cover container;
  confirmation host photo has a 40x40 circle; success glyph is 48 inside 96x96;
  account glyph is 14 inside 32x32. Photos are URLs, not downloaded files.
- Normal actions are 48dp, compact date-change 34dp, header actions 44dp and
  H07 show-code 52dp. Long labels/text may grow without clipping. Section layouts
  are unframed per repository guidance, with 8dp radii for actual framed tools;
  no decorative card nesting or ornamental H07 circle was added.
- Confirmation's View Itinerary placeholder leads to actual booking detail under
  an accurate label: no itinerary relationship is provided by this direct booking.
- Strings follow existing English/Vietnamese preference and zero letter spacing.
  Date/time values use the existing Vietnam service timezone (UTC+7).

## Maps

The exact public Google Share/Embed `pb` URL supplied by the user is centralized
in `src/config/map-locations.ts`. It targets Pun Coffee in Khe Sanh, not every
Experience's meeting point. It is shown only for the Hướng Phùng sample-area
mapping, labelled Reference venue and explicitly not a confirmed meeting point.
Other locations retain their own map configuration or unavailable state.

The iframe is responsive inside the existing 220dp-high WebView, retains Google's
strict-origin-when-cross-origin referrer policy, uses no geolocation permission,
and has retry/external-map recovery. A native client containing react-native-webview
is required; a JS reload cannot install its native module. This batch does not
claim embedded Google Maps has been visually verified until that is observed.

## Backend blockers

- No guest-contact/notes, payment, authorized Host booking-management, credential
  issuance/read/revoke/allowance or confirmed meeting-coordinate contract exists.
- BookingController's GET list/detail currently call unrestricted service reads;
  they do not enforce per-user ownership in the inspected methods. Mobile filters
  My Bookings and checks returned booking.userId against `/me` before showing
  confirmation/detail. This is defense in depth, not backend authorization.
  Server ownership/role checks remain a required security fix outside this scope.
- Existing real seed occurrences are September 5-6 and have expired. Real-device
  live booking tests need backend-managed future availability. No DB, backend,
  API origin, firewall or session configuration was changed.

## Verification

- TypeScript and lint passed. Full suite: 18 suites / 133 tests passed, including
  form validation, sample submission deduplication, date/form preservation,
  confirmation/detail reopen, real status/failure handling, ownership filtering,
  persisted credential revocation, expiry/allowance checks, map scoping and the
  WebView iframe/error/retry path with a mocked native WebView.
  Additional Experience-entry tests cover explicit sample review, quantity
  preservation, dismiss/back, mode/API guards and unavailable sample recovery.
- Device screenshots captured updated Checkout and H07 on Xiaomi 23106RN0DA,
  720px wide at 2px/dp, in ignored `artifacts/booking/checkout.png` and `host.png`.
  Correct checkout remote image, progress segments and responsive text render.
  Checkout's sample action was subsequently shortened to avoid a two-line label.
- Reopened Experience Detail on the connected phone and captured
  `artifacts/booking/experience-checkout-entry.png`: the updated sample notice and
  enabled 48dp Continue booking action are visible. The new review-sheet tap
  still needs manual device interaction; automated coverage is listed above.
- The user manually submitted the sample checkout and reported reaching
  Experience Confirmed. ADB gesture injection remains blocked. Large-text,
  embedded-map and full physical interaction
  verification are not claimed from automated tests.
- Android/iOS JavaScript export passed using `--no-bytecode`, output
  `.expo/booking-batch-export`. This is not a native release build. No real
  payment/booking or APK installation was performed in this batch.
- The existing generated Android autolinking manifest does not contain
  `react-native-webview`. Rebuild the development client to install that native
  module before claiming in-app embedded Maps on the current installed client.

Versioned Expo 57 documentation was consulted before edits:
[Expo SDK 57](https://docs.expo.dev/versions/v57.0.0/).
