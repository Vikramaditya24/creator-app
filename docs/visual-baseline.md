# Visual baseline

All measurements below are CSS pixels at 1x from Figma Properties. This is a starter specification for the first implementation review. Only the listed frames and layers were measured.

| Frame | Width | Height |
| --- | ---: | ---: |
| 3a email ACC-001 | 1440 | 960 |
| 3a phone ACC-001a | 1440 | 960 |
| C1 Calls landing | 1440 | 1024 |
| C5 Availability | 1440 | 1024 |

## Email sign-in overlay

| Layer | Geometry | Appearance |
| --- | --- | --- |
| Auth Card | 560 × 611 at (440, 174.5), radius 24 | White, 1px #E2E0E6 border, shadow 0 4px 12px 0 rgba(0,0,0,.08) |
| Section A | 558 × 432, padding 48px 48px 32px, vertical gap 24 | Five items in the order below |
| Brand Mark | 72 × 72, radius 36 | Centered |
| Heading Group | 462 × 56, gap 4 | Center both lines |
| Email Row | 462 × 24 | Space between label and phone toggle |
| Textfield | 462 × 56, horizontal padding 16 | White, 1px #E2E0E6, Radius/SM |
| Primary disabled | 462 × 48 | #E5E5E8, Radius/SM, padding tokens Space/100 and Space/300 |
| Divider | 558 × 1 | #F0EEEB |
| Section B | 558 × 176, padding 32px 48px 48px, vertical gap 12 | Google above Apple |

The card width reconciles as 2 + 96 + 462 = 560. Its height reconciles as 2 + 432 + 1 + 176 = 611. Center using layout and preserve the half-pixel offset. Both booking frames have a white background.

| Text | Typography | Color |
| --- | --- | --- |
| Welcome to Creators.app | Geist 600, Subheading Large, 28px text box, 0% tracking | #353241 |
| Please sign in or sign up below. | Font/Family 400, Body, 24px text box, 0% tracking | #5F5F69 |

The text box heights are measured. Font size and line height use named variables. Resolve those values, the body family, Radius/SM and spacing aliases before approving a visual match.

## Assets and verification

- Inspect the image.png fill behind the auth card, brand mark, Google and Apple marks. Export individual assets where available. Verify the actual font files and weights. No asset binaries are included in this audit.
- Inventory dashboard icons, avatars, preview imagery and any illustration when opening the corresponding frame. Keep raw design files and unrelated canvas content out of the public repo.
- Capture a clean 1x reference per target without selection borders, comments or connector lines. Render the same state at the native viewport with fonts ready and animations settled.
- Compare screenshots with an overlay and pixel diff. Check card bounds, text baselines, icon sizes, focus states and shadow separately. Log any residual differences before approval.
- No dedicated narrow viewport was confirmed. Proposed extra tests at 390, 768 and 1280px are responsive checks. Verify keyboard order, modal focus return, scrolling and absence of horizontal overflow.
