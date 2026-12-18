# Phase 6 visual quality review

## Reference measurements

The original 1x exported Figma rasters remain outside Git. Inspecting the references and previously captured local comparison screenshots yielded these targets:

| Frame | Canvas | Reference geometry (CSS px) | Correction |
| --- | --- | --- | --- |
| ACC-001 | 1440 × 960 | card (440,174.5), 560 × 611; field (489,447.5), 462 × 56; primary 462 × 48 | Preserve exact existing card rules and scope decline-modal note styles so they cannot affect authentication. |
| C0 | 1440 × 1024 | rail 266; hero (306,118), 1094 × 404; setup panel (306,542), 1094 × 257 | Shift artwork 24px left, reduce hero bottom spacing and setup-button height. |
| C1 | 1440 × 1024 | rail 266; stats (300,119), 255 × 134 each, 24px gaps; first request (300,381), 736 × 200; second (300,593), 736 × 170; upcoming (300,817); next call (1060,309), 340 × 191 | Correct heading/list vertical spacing, apply reference colors and use reference video, voice and sparkle icons. |

Reference dominant colors: sidebar #F5F6F9, rail stroke #C0BEBC, card stroke #E2E0E6, main background white, dark surfaces #18171D, dark secondary surfaces #2E2D34, monogram #2B2B2B, deadline #FFF4E5. The desktop dashboard remains viewport-wide with one document scrollbar; on classic scrollbar platforms its usable content width excludes the scrollbar. No max-width or horizontal margins have been reintroduced.

## Responsive improvements

- Mobile navigation has a dismissible backdrop, keyboard Escape and expanded-state semantics.
- Booking metadata wraps instead of overflowing; narrow stats and CTA widths adapt.
- Pricing, time-zone and booking-link controls can wrap at narrow widths.
- Crop and call dialogs can scroll on short viewports, while the page underneath is locked for call dialogs.
- Existing tablet/mobile layouts remain inferred from the supplied desktop design.

## Reproducible comparison

Run the app on port 3100 and open a fresh browser workspace. Export an original Figma reference at 1x and keep it outside version control. From the project:

    npm run compare -- "path/to/ACC-001.png" /
    npm run compare -- "path/to/C0.png" "/bookings?intro=1"
    npm run compare -- "path/to/C1.png" "/bookings?call=waiting"

Run one comparison at a time. Open http://127.0.0.1:3101. The viewer supports implementation, reference, 50% overlay and difference. Set browser zoom to 100%. If the browser reserves a scrollbar gutter, compare content at the same effective CSS viewport width. Wait for fonts and loading state to settle. No raw Figma export is committed.

## Final browser checklist

- Native reference size: sign-in, phone flow, invalid email, password branches, reset and OTP; profile and crop; website customization; bookings welcome and requests; request details and decline; availability tabs, copy hours, unavailable dates and unsaved changes; join and reminders.
- 390px and 768px: no horizontal overflow, full input and CTA visibility, modal scrolling, navigation open/close and keyboard Escape.
- Desktop: sidebar spans height, only document scrolls, schedule card columns align. Check at 1440 and 1920 widths.
- Complete onboarding with a synthetic image; change the theme, enter dashboard and reload; verify profile and theme restoration through UI.
- Repeat saved availability, accept/decline/undo and cancellation checks. Confirm demo query routes start from the fixture state.

The earlier phases include functional browser tests for most of these states, and Phase 5 verified persisted requests, price and cancellation on refresh. Fresh Phase 6 browser screenshots could not be captured: the in-app browser timed out on both local test addresses even after a server reported ready. Reference/earlier screenshot review and the production checks are not proof of pixel equality. Perform the above final live QA before submission.

## Phase 6b live results

The local server was reachable in the subsequent pass. Desktop C0 and C1 rendered at 1440px; the 266px rail begins at x=0, and C1 has one document scrollbar (1425px usable width, 1425px scroll width). The populated dashboard showed no horizontal overflow at 768px (753px usable) and 390px (375px usable). Mobile availability, pricing and sign-in also fit. Opened request details, availability, pricing, past calls and the live-call preview, and verified mobile navigation expanded state and Escape dismissal. The dashboard fixtures retained their waiting and started states on explicit preview URLs. All 20 regression tests and the live HTTP workspace round-trip passed. The earlier build is unchanged. A separate fresh auth browser session did not reliably accept interaction, so the complete signup/photo/theme browser round-trip was not repeated; earlier browser tests and the successful HTTP round-trip remain the evidence. Exact pixel equality was not measured. See PHASES.md for the checkpoint and deployment handoff.
