# Creators.app assignment

The submission consists of a GitHub repository URL and a live application URL. The visual reference is the [Assignment canvas](https://www.figma.com/design/YdyFaMZAga19l4V4gWkBpF/Assignment?node-id=0-1).

## Reviewing changes

Commits use a phase scope such as docs(phase-0) or feat(phase-1). Each phase ends with a PHASES.md entry and an annotated tag named phase-N. Keep fixes as separate commits so the reasoning and verification remain visible.

- Run `git log --oneline --decorate --reverse` for the full timeline.
- Run `git log --oneline --grep="(phase-0)"` for one phase.
- Run `git show phase-0:PHASES.md` for the audit checkpoint.
- Once phase-1 exists, run `git diff --stat phase-0..phase-1` for its file changes.

## Delivery sequence

0. Inspect source frames, map states and establish visual checks.
1. Set up Next.js and TypeScript, then compare the first email screen with Figma.
2. Implement authentication states and recovery.
3. Build creator onboarding, avatar handling and website preview.
4. Implement bookings, availability and call states.
5. Integrate data and services where needed. Document demo behavior.
6. Test responsiveness, keyboard interaction and visual fidelity.
7. Publish, verify both links in a fresh browser session and document setup.

The sequence is a project plan. The job description leaves the assignment stack and backend scope open.

## Running the first screen

Use Node 24 and npm. From a fresh checkout run `npm install`, then `npm run dev` and open http://localhost:3000. The preview keeps form values in memory. No credentials are sent and no provider sign-in occurs.

For a production review run `npm run build`, `npm test`, then `npm start -- -H 127.0.0.1 -p 3100`. The tests inspect compiled markup and local assets.

### Visual review

Export [3a ACC-001](https://www.figma.com/design/YdyFaMZAga19l4V4gWkBpF/Assignment?node-id=1-1527) as a 1x PNG. Keep it outside Git. With the production server running, use a second terminal to run `npm run compare -- "path/to/reference.png"`. Open http://127.0.0.1:3101 at 100% zoom. The frame is fixed at 1440 × 960. Matching pixels appear black. Scroll below the frame to toggle the difference layer. Check the direct app separately at 390px and 768px for clipping and keyboard focus.

The desktop artwork includes four small raster assets extracted from the supplied frame. The backdrop is reconstructed in CSS. The local font uses the Geist file bundled with the pinned Next.js release. Recheck its path when upgrading Next.js.

## Phase 2 demo walkthrough

Use sample values only. These are front-end simulations. No reset email or SMS is delivered. There is no database, session or account creation yet. Google and Apple still show preview notices.

| Path | How to reproduce |
| --- | --- |
| Log in | Enter aanya@example.com and Creator@123. Try an incorrect password first. |
| Recover | Choose Forgot password?, send the link, then try Resend link or Back to Log In. |
| Register | Enter new.creator@example.com or another valid address. Try weak123 and then Creator@123. Edit returns to the contact form. |
| Verify mobile | Use 9876543210 or +91 98765 43210. Try 482916, then 123456. Resend becomes available after 30 seconds. |
| Finish | Successful authentication opens profile completion. Use Start over in the website confirmation to reset. Refreshing clears all state. |

Run the validation tests with `node --test tools/auth.test.mjs`. Run `npm run build` before `npm test` for the full suite.

## Phase 3 walkthrough

1. Complete any demo login, signup or verification path above.
2. Enter Aanya Kapoor and try aanya. Select aanya.kapoor from the suggestions. The local reserved names are aanya, support, creators and admin.
3. Choose a JPG or PNG. Drag or use arrow keys to position the picture, zoom, then save. A photo is required. The 300px recommendation is advisory. Select Replace Photo to change it.
4. Continue to the website. Switch colors and fonts. The example feed is illustrative. Its subscription and posting controls do not perform transactions.
5. Complete or skip opens a local confirmation with options to edit, return or start over. Settings survive edits but not refresh. The editor never publishes or uploads your photo. Alternative fonts load from Google Fonts with a system fallback.

Run the crop and handle checks with `node --test tools/profile.test.mjs`.

## Phase 4 walkthrough

- /bookings?intro=1 opens the onboarding introduction. /bookings opens the populated dashboard.
- Accept, decline or undo a request. Manage availability & Pricing opens the editor. Save and discard resolve draft changes.
- The sample call clock begins 2h 15m before Kabir's call and advances in real time. For quick review, use the links below.

| Preview | URL |
| --- | --- |
| Waiting (join disabled) | http://localhost:3000/bookings |
| Join window open (8 minutes early) | http://localhost:3000/bookings?call=soon |
| Ten-minute notification | http://localhost:3000/bookings?call=reminder |
| Notification while editing availability | http://localhost:3000/bookings?call=transition (open Manage availability within 15 seconds) |
| Call started | http://localhost:3000/bookings?call=started |

Open a scheduled call's menu to view details or confirm cancellation. Cancel all upcoming calls is also available. The next-call card and list reflect changes immediately. Use Remind me in 5 min to snooze; a started-call notification replaces the upcoming reminder even if it was dismissed. Join opens a simulated lobby without microphone or camera access. No real booking, notification, cancellation, refund, call or payment is sent. All data is local to the mounted demo; reload resets it.
