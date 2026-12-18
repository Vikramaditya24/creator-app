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

Use Node 24 and npm. From a fresh checkout run `npm install`, then `npm run dev` and open http://localhost:3000. The preview uses an anonymous, browser-scoped demo workspace saved by the local API. No credentials are sent and no provider sign-in occurs.

For a production review run `npm run build`, `npm test`, then `npm start -- -H 127.0.0.1 -p 3100`. The tests inspect compiled markup and local assets.

### Visual review

Export [3a ACC-001](https://www.figma.com/design/YdyFaMZAga19l4V4gWkBpF/Assignment?node-id=1-1527) as a 1x PNG. Keep it outside Git. With the production server running, use a second terminal to run `npm run compare -- "path/to/reference.png"`. Open http://127.0.0.1:3101 at 100% zoom. The frame is fixed at 1440 × 960. Matching pixels appear black. Scroll below the frame to toggle the difference layer. Check the direct app separately at 390px and 768px for clipping and keyboard focus.

The desktop artwork includes four small raster assets extracted from the supplied frame. The backdrop is reconstructed in CSS. The local font uses the Geist file bundled with the pinned Next.js release. Recheck its path when upgrading Next.js.

## Phase 2 demo walkthrough

Use sample values only. Authentication is simulated. No reset email or SMS is delivered, and no real user account is created. An anonymous demo workspace cookie is used for persistence. Google and Apple still show preview notices.

| Path | How to reproduce |
| --- | --- |
| Log in | Enter aanya@example.com and Creator@123. Try an incorrect password first. |
| Recover | Choose Forgot password?, send the link, then try Resend link or Back to Log In. |
| Register | Enter new.creator@example.com or another valid address. Try weak123 and then Creator@123. Edit returns to the contact form. |
| Verify mobile | Use 9876543210 or +91 98765 43210. Try 482916, then 123456. Resend becomes available after 30 seconds. |
| Finish | Successful authentication opens profile completion. Use Start over in the website confirmation to reset. Refreshing resumes completed onboarding stages; incomplete form fields are not saved. |

Run the validation tests with `node --test tools/auth.test.mjs`. Run `npm run build` before `npm test` for the full suite.

## Phase 3 walkthrough

1. Complete any demo login, signup or verification path above.
2. Enter Aanya Kapoor and try aanya. Select aanya.kapoor from the suggestions. The local reserved names are aanya, support, creators and admin.
3. Choose a JPG or PNG. Drag or use arrow keys to position the picture, zoom, then save. A photo is required. The 300px recommendation is advisory. Select Replace Photo to change it.
4. Continue to the website. Switch colors and fonts. The example feed is illustrative. Its subscription and posting controls do not perform transactions.
5. Complete or skip opens the bookings introduction or dashboard. Completed profile details, cropped photo and theme survive refresh. The photo is saved in the demo workspace, not published to a real website. Alternative fonts load from Google Fonts with a system fallback.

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

Open a scheduled call's menu to view details or confirm cancellation. Cancel all upcoming calls is also available. The next-call card and list reflect changes immediately. Use Remind me in 5 min to snooze; a started-call notification replaces the upcoming reminder even if it was dismissed. Join opens a simulated lobby without microphone or camera access. No real booking, notification, cancellation, refund, call or payment is sent. The default dashboard saves decisions, cancellations and settings. The call timing preview URLs and intro preview are intentionally temporary and reload resets them.


## Phase 5 - Persistent demo workspace

The frontend calls the Next.js Node runtime API at /api/workspace?scope=creator or /api/workspace?scope=sample. GET loads a snapshot, PUT validates and saves it, and DELETE resets that scope. Each browser receives an opaque HttpOnly SameSite cookie; creator and sample scopes are independent. The sample preview query routes bypass persistence to provide reproducible call states.

SQLite is provided by Node 24 (node:sqlite); no external database service or password is required. By default the database is stored in .data/workspaces.sqlite (git ignored). Set CREATORS_DATA_DIR to an absolute writable persistent directory on the deployment host if necessary. A single Node server with persistent storage is recommended; a read-only or ephemeral serverless filesystem cannot provide durable persistence. The anonymous cookie lasts 30 days; stale records are removed on a subsequent load. This is a demo, not production identity, account security, publication, payments or call delivery. Use synthetic profile details and a sample image. Settings are last-write-wins across simultaneous tabs.

- To check refresh persistence, accept a request in /bookings, edit Pricing, save, reload, then reopen the editor. The changes should remain.
- Complete a profile with a sample cropped PNG or JPG, change its theme and refresh. A completed stage is restored. Unsaved profile and availability drafts are not restored.
- Start over in the sidebar resets the current workspace; it is destructive to that demo's saved content.
- Run node --test tools/workspace.test.mjs for validation and SQLite tests.
- With the server running, run node tools/check-workspace-api.mjs for the HTTP integration check (creates and cleans up its own synthetic workspace). Set CREATORS_TEST_ORIGIN to test another server.
## Phase 6 visual review

See [visual review measurements and final checklist](docs/phase-6-visual-review.md). The comparison helper accepts a native-size PNG, optional route and optional local origin, e.g. npm run compare -- "path/to/reference.png" "/bookings?call=waiting" http://127.0.0.1:3100. It supports reference, implementation, overlay and difference views. The original Figma exports stay outside Git.
