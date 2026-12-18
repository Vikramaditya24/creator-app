# Phase history

## Phase 0 · Design discovery · 17 December 2026

Checkpoint tag **phase-0** on main. Local Git only.

| Commit | Result |
| --- | --- |
| 89b1f32 | [Review workflow and scope](README.md) plus ignore rules |
| 554f404 | [Creator and booking state map](docs/flows.md) with proposed interaction checks |
| 94a81ae | [Desktop measurements, asset checklist and screenshot procedure](docs/visual-baseline.md) |

Verified 19 distinct named booking IDs in the inventory and reconciled the sign-in card width and height against its child layers. No UI or backend was built. No prototype execution or screenshot comparison has been performed.

### Handoff to Phase 1

Start with the email sign-in frame at 1440 × 960. Resolve Figma aliases and obtain individual assets before visual review. The earlier npm experiment was outside this repository. Registry DNS failed and the offline cache lacked type metadata. Verify dependency installation before committing a lockfile.

Keep the first review focused on one screen. Record the implementation commits, verification results and any remaining discrepancies here before tagging phase-1.

## Phase 1 · Email entry preview · 17 December 2026

Checkpoint tag **phase-1** on main. Visual approval pending.

| Commit | Result |
| --- | --- |
| 14d69c2 | Next.js, TypeScript, Tailwind and Geist |
| 3e633bb | Sign-in card, provider controls, local contact method toggle, four Figma assets |
| e670afb | Production HTML and asset tests, local difference viewer |

The production build, TypeScript check, npm ci dry run and both compiled-output tests passed on Windows. Registry DNS was unavailable. npm installed cached packages. Regenerate and validate the lockfile on a connected build host before deployment because optional binaries for other platforms have incomplete metadata.

The in-app browser timed out reaching the local servers. Browser comparison, keyboard checks and responsive review remain open. Confirm 20px and 16px type sizes, the 8px field radius, decorative backdrop and text rasterization against the PNG. The phone toggle is a preview. Authentication, actual provider connections, error variants and navigation remain outside this checkpoint.

### Phase 1 screenshot review

The supplied desktop screenshot is consistent with 1.25 physical pixels per CSS pixel. Card width and control heights agree with the design at that scale. Adjusted the decorative heading to prevent trailing overflow and follow the card vertically. A native-size visual comparison is still pending.

## Phase 2 · Authentication screens · 17 December 2026

Checkpoint tag **phase-2** on main. [Demo instructions](README.md#phase-2-demo-walkthrough).

| Commit | Result |
| --- | --- |
| f84862e | Contact routing, password and OTP rules with tests |
| ef6131e | Password and recovery forms, timer, verification and error states |
| 506b06d | Navigation, mobile contact entry, component styles and focus handling |

The production build and six tests passed. Browser checks covered invalid email, login failure and success, reset and resend, weak password, registration, Edit, OTP failure, timed resend and verification. Verified six 56px boxes on desktop and a single row at 390px. At 1440px the registration, login and OTP cards measured 454, 458 and 386px tall. The entry card measured 609.6px at 1.25 device scale because 1px borders snapped to 0.8px. No pixel equality claim.

Assumptions include a single demo login, Indian mobile numbers, fixed verification code and an interim completion screen. Email, SMS, OAuth and account storage remain outside this phase. Connect onboarding in Phase 3.

## Phase 3 · Profile and preview

Checkpoint tag **phase-3** on main.

| Commit | Change |
| --- | --- |
| 3d11df9 | Username rules and crop geometry, keyboard and pointer controls, tests |
| 1f8c1d6 | Profile form, image handling and suggestions |
| 0166d3c | Connect authentication to profile and personalized preview |
| 0ab6584 | Mobile feed, zoom control and theme retention |

Production build and eight tests passed. Browser checks covered taken usernames, missing photos, unsupported files, unreadable PNG retry, crop save, theme switching, profile editing and reset. At 1440px the profile was 440px wide and the preview was 800px wide. At 390px the sample feed uses a single scrollable column. This is an inferred responsive layout. Full pixel equivalence remains unverified.

The Figma example uses aanya for both success and conflict. The demo treats it as taken. The sample cover comes from the supplied website frame. Profile and theme data stay in memory. Both website actions stop at a confirmation until dashboard integration.

## Phase 4a — Bookings welcome and dashboard

3d9c2fb connects Complete to C0 (3:6382) and Skip to C1 (3:3860). Review /bookings?intro=1 and /bookings directly. Setup currently opens the dashboard demo. Request actions, availability, call controls and unrelated navigation have preview feedback only. No booking is changed. The third upcoming row uses sample data below the frame cutoff.

Compared Edge renders with 1440 × 1024 Figma exports and checked both layouts at 390px. Mobile stacking and menu behavior are inferred. Exact pixel parity and end-to-end interactions remain unverified. Production build and eight existing regression tests passed before final spacing and icon adjustments.

## Phase 4b — Fan request decisions

ff1d370 implements C23 (request drawer), C36 (decline form) and C32 (refund feedback), plus an inferred accept flow and empty pending state. Decline reason, optional note and booking-link preference are stored in the decision for this demo. Accept inserts the call in chronological order. Undo reverses the latest decision for eight seconds. All state is in memory and resets on reload. No real payment, refund, booking or message is sent. The additional conflicting request described in C23 is informational sample copy.

Production build (including TypeScript) and all ten regression tests passed. Figma frames were inspected at enlarged canvas zoom. The local browser connection timed out, so interactive browser validation and exact pixel comparison remain pending.

## Phase 4c - Availability and pricing

Implements C5, C25, C26/C26b, C27, C40/C40b and C41/C42. Manage availability and both setup buttons enter the editor. Drafts are separate from saved settings; save, discard and cancel preserve the intended destination. The dashboard stays mounted so request decisions survive editing. Hours are sorted and validated against overlap; copying replaces selected days and skips identical schedules. Calendar ranges are inclusive and cannot overlap existing exceptions.

The pricing tab and its editable video/voice amounts are inferred from the booking examples. The October 2026 calendar and example conflict warnings are fixed demo data from C27 (distinct from C1's sample upcoming list). Settings last for the mounted session; booking links, payments and availability publication have no backend. Browser checks at 1440px and 390px covered add hours, copy/recopy, date selection, warning, save on tab change, discard on exit, retained settings and request drawer. Exact pixel parity remains unverified.

Implementation commit d2f93a6. Production build and all 13 automated tests passed. Tested saving a copied schedule, then returning to the booking request drawer.

## Phase 4d - Scheduled calls and reminders

Implementation commit b172c76 covers C48, C49, C50, C51 and C51b. A shared demo clock controls the upcoming list, next-call card and notification. The ten-minute threshold enables joining, start time switches the controls to red, and the call leaves upcoming after its duration. Dismissal is per call and phase; five-minute snooze never suppresses the live alert. Cancel confirmation updates the list and next-call card. Menu options, past call list and lobby are inferred from the supplied frames where no further screens were provided. No actual call, notification, cancellation or refund is sent. The notification appears on both dashboard and availability pages while the Bookings component stays mounted; unrelated sidebar destinations remain placeholders.

Production build and all 16 tests passed. Browser checks covered upcoming reminder snooze, cancellation confirmation, next-call change, live reminder and lobby, and a timed notification appearing while editing Availability without navigating away from it. Checked desktop 1440px and mobile 390px document widths. Exact pixel parity remains unverified. README lists direct preview routes for review. This completes the planned phase 4 booking features; phase 5 is data/service integration as needed, before visual QA and deployment.

## Phase 5 - Demo data persistence

Implementation commit 6fbb263 adds an anonymous browser-scoped Next.js API with validated workspace snapshots stored in SQLite. Completed onboarding stages, profile and cropped sample photo, website theme, availability, pricing, request decisions and cancellations survive reload. The sample dashboard is stored separately; explicit call-state and intro preview URLs are volatile. Unconfirmed form drafts and simulated call clock are not durable. Availability waits for a successful API save; optimistic changes display recovery feedback on failure. Authentication, payments, notifications and actual calling still remain simulated. A single Node 24 host with writable persistent storage is needed for durable deployment, and concurrent tabs have last-write-wins semantics.

Production build, TypeScript and all 18 automated tests passed. HTTP checks verified persistence and reset of a synthetic workspace, isolation, validation and profile/photo/theme round-trip. Browser checks verified booking acceptance, pricing and cancellation after refresh, and resumption of onboarding. The computer disconnected during the final file-picker check; complete browser-level photo/theme restoration remains to be confirmed during Phase 6. No external database or real account was created.

## Phase 6a - Reference corrections and responsive polish

307cb38 applies measured C0/C1 color and spacing corrections, reuses the relevant reference icons, restricts decline note CSS to its dialog, adds narrow-screen safeguards and accessible mobile navigation dismissal. The existing full-width dashboard is preserved. Production build, TypeScript and all 20 tests passed. The guide docs/phase-6-visual-review.md records the measurements, residual differences and reusable comparison workflow. A fresh browser pass could not be completed because the in-app browser timed out connecting to both local development and production preview servers. Tag phase-6a marks the completed code and offline QA checkpoint; final browser-level visual comparison and photo/theme restoration remain pending. No pixel-perfect equality is claimed.

## Phase 6b - Live QA checkpoint

Live browser QA succeeded for C0 and C1 at 1440px, C1 at 768px and 390px, the 390px pricing/availability layouts, request details, past calls, and the started-call reminder. The desktop rail is 266px wide and starts at x=0, with visible (non-scrolling) overflow; the document alone scrolls. At a 1440px viewport with the Windows scrollbar, usable width and scrollWidth both measured 1425px. At 768px they both measured 753px; at 390px they both measured 375px for the populated dashboard and availability, and 390px for pricing/sign-in without a vertical scrollbar. The mobile menu expanded, then closed on Escape. No horizontal overflow was observed in these checks. The fresh email entry rendered at both desktop and mobile sizes, and the existing local session hydrated to the profile screen. A separate 127.0.0.1 browser session did not reliably respond to the auth toggle or input automation, so a new end-to-end registration and upload was not repeated in this pass. Earlier Phase 2/3 browser checks remain the evidence for those interactions.

All 20 automated tests passed again, and the live HTTP workspace check passed for persistence, invalid data, cross-origin rejection, session/scope isolation, profile/photo/theme round-trip and synthetic workspace reset. The previously successful Phase 6a production build is unchanged. No source changes were needed in this pass. Reference geometry and visual appearance were reviewed, but no complete pixel-diff pass or pixel-equality guarantee is made. The mobile layouts are inferred; real OAuth, email/SMS, calling, payments and unrelated dashboard sections remain demonstration-only. Full browser photo/theme restoration remains unverified; the API round-trip passed. Phase 7 should prepare a reproducible deployment, check the build on a connected Linux/Node 24 host, and verify the public URL before submission.

## Phase 7 - Deployment preparation

46f4faf adds the Render free-service Blueprint, Node pin, Linux CI build/test/HTTP check and reviewer-oriented README. The initial audit flagged the pinned Next.js version. The user successfully installed Next.js 16.5.3, rebuilt, tested and audited; the subsequent local check confirmed the updated package and lockfile, zero missing dependency versions, complete Linux x64 native package metadata and all 20 tests passing. Telemetry is disabled in the hosting and CI configurations. The free Render configuration has ephemeral storage and may lose demo data on sleep, restart or deploy; local and persistent-disk hosting retain SQLite state. Public deployment and live smoke tests remain to be completed.
