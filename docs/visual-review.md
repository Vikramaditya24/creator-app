# Visual verification

## Reference geometry

Measured from the supplied Figma frames at 1x. Dimensions are CSS pixels.

| Frame | Canvas | Reference landmarks |
| --- | --- | --- |
| ACC-001 (email sign-in) | 1440 x 960 | Card 560 x 611, positioned at (440, 174.5); input 462 x 56; primary button 462 x 48 |
| C0 (booking welcome) | 1440 x 1024 | Sidebar width 266; hero (306, 118), 1094 x 404; setup panel (306, 542), 1094 x 257 |
| C1 (booking dashboard) | 1440 x 1024 | Sidebar width 266; stats cards 255 x 134 with gap 24; first request (300, 381), 736 x 200; next call (1060, 309), 340 x 191 |

Desktop design colors include sidebar `#F5F6F9`, rail border `#C0BEBC`, card border `#E2E0E6`, dark surface `#18171D` and deadline background `#FFF4E5`.

## Reproduce a comparison

1. Export the corresponding Figma frame as a native-size 1x PNG without selection overlays. Keep the original reference outside Git.
2. Start the app locally with `npm run dev` or a production build on port 3000.
3. Run one comparison at a time, for example:

```bash
npm run compare -- "path/to/ACC-001.png" / http://localhost:3000
npm run compare -- "path/to/C0.png" "/bookings?intro=1" http://localhost:3000
npm run compare -- "path/to/C1.png" "/bookings?call=waiting" http://localhost:3000
```

4. Open http://127.0.0.1:3101 at 100% zoom. Compare reference, implementation, 50% overlay and difference. Allow fonts and loading states to settle. Account for the native scrollbar gutter when matching the usable viewport width.

## Responsive checks

The dashboard was reviewed at 1440, 768 and 390 CSS pixels; no horizontal overflow was observed. The desktop sidebar is 266px wide and does not have a second scrollbar. Mobile navigation opens, exposes expanded state and closes via Escape. Pricing, availability, booking request details, past calls and live-call states were opened in the browser. Mobile and tablet layouts are adaptations of the desktop reference. A complete pixel-difference check of every screen has not been performed.
