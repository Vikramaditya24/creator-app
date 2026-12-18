# Creators.app

A responsive implementation of the creator authentication, onboarding and bookings experience from the supplied [Figma design](https://www.figma.com/design/YdyFaMZAga19l4V4gWkBpF/Assignment?node-id=0-1).

## Features

- **Authentication:** email and mobile entry, login, registration, password recovery, OTP, validation and error states.
- **Creator onboarding:** profile completion, username suggestions, avatar cropping, and website preview with theme customization.
- **Bookings:** request details, accept/decline with undo, upcoming and past calls, cancellation, availability, pricing and timed call reminders.
- **Responsive interface:** desktop, tablet and mobile layouts, keyboard-accessible controls and dialogs.
- **Demo persistence:** browser-scoped SQLite storage for completed onboarding, settings and booking decisions.

## Technology

Next.js App Router, React, TypeScript, CSS/Tailwind, Node.js route handlers and SQLite (`node:sqlite`).

## Run locally

Requires Node.js 24 (the project pins 24.14.0) and npm. No environment secrets or external database are required.

```bash
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo walkthrough

Use synthetic details and a sample image; this is not a real authentication service.

| Flow | How to try it |
| --- | --- |
| Email login | Enter `aanya@example.com`, then `Creator@123`. |
| Signup | Enter `new.creator@example.com` and choose a valid password, e.g. `Creator@123`. |
| Mobile verification | Enter `9876543210` and use OTP `123456`. |
| Creator profile | Enter a name, choose an available username and upload a sample JPG or PNG. Crop and save the photo. |
| Website preview | Customize color and font; complete or skip to bookings. |
| Booking requests | Accept, decline or view a request; open availability and pricing to edit settings. |

For direct access to booking states:

| Screen | Route |
| --- | --- |
| Booking welcome | `/bookings?intro=1` |
| Bookings dashboard | `/bookings` |
| Join window open | `/bookings?call=soon` |
| Upcoming call reminder | `/bookings?call=reminder` |
| Live call and notification | `/bookings?call=started` |

The default dashboard saves changes across reloads. Explicit preview URLs are temporary fixtures so each state can be reproduced independently.

## Architecture

| Directory | Responsibility |
| --- | --- |
| `app/` | Pages, global styling and workspace API |
| `components/` | Reusable UI, feature components, validation and booking state logic |
| `lib/` | Workspace model, validation and SQLite storage |
| `public/` | Local visual assets |
| `tools/` | Regression tests, HTTP integration test and visual comparison utility |

The workspace API exposes `GET`, `PUT` and `DELETE` at `/api/workspace`, with independent creator and sample scopes. An anonymous HttpOnly, SameSite cookie identifies each browser workspace. The API validates saved data, and the database is excluded from Git. Set `CREATORS_DATA_DIR` to change the storage directory. Behind a reverse proxy, set `CREATORS_PUBLIC_ORIGIN` to the canonical public origin if the host does not supply `RENDER_EXTERNAL_URL`.

## Verification

```bash
npm run build
npm test
```

The regression tests cover authentication validation, profile cropping, booking state transitions, schedule rules, reference assets and workspace isolation. To verify the running API:

```bash
node tools/check-workspace-api.mjs
```

This uses an isolated synthetic workspace and cleans up its own test data. The GitHub Actions workflow runs the build, regression tests and HTTP integration check on Linux.

## Deployment

`render.yaml` configures a Node.js web service with the following settings:

| Setting | Value |
| --- | --- |
| Build | `npm ci --include=dev && npm run build && npm test` |
| Start | `npm start -- -H 0.0.0.0` |
| Node.js | `24.14.0` |
| Health check | `/` |

The free hosting configuration may have a cold start and uses ephemeral storage. SQLite persists across refreshes while the service is running; durable hosting requires a persistent disk with `CREATORS_DATA_DIR` pointing to its mount path.

## Demo scope

This assignment focuses on visual implementation and interactive frontend flows. Authentication, social sign-in, email/SMS delivery, payments, video calls and website publication are simulated; no real accounts, transactions or messages are created. The mobile and tablet layouts adapt the supplied desktop designs. Reference measurements were reviewed, but exact pixel equality across every screen has not been established.

