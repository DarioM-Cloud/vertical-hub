# Vertical Hub

A hub between climbing gyms and climbers in Spain: a map of real gyms, wall resets and events from demo gyms, estimated occupancy with quiet hours, and a personal climbing logbook. Gym staff publish their content from a small CMS inside the app.

Live demo: https://vertical-hub-snowy.vercel.app

The interface is in Spanish. Real gyms show only facts from their own websites; everything invented lives in two gyms marked as examples.

## What it does

- **Gym directory and map.** 13 real gyms with address, website and disciplines, on a Leaflet and OpenStreetMap map.
- **Gym pages.** Walls, routes with their grade, recent resets, events with a month view and a calendar feed (`.ics`) you can subscribe to.
- **Estimated occupancy.** A GitHub Actions job plays a turnstile every hour and posts the counts to an authenticated endpoint. The gym page shows people inside now and a weekday by hour chart of quiet times, labelled as simulated.
- **Climbers.** Logbook with a level per discipline, public or private profile, follows, saved events and a private calendar feed.
- **Staff CMS.** Staff of a gym edit walls, routes and events, publish a reset in one step, and every change goes to an audit log.
- **Privacy.** Download all your data as JSON and delete your account yourself.

## Stack

Next.js 16 (App Router, Server Components, server actions), React 19, Firebase Auth, Firestore, Firebase Admin SDK, Zod, SCSS modules, Leaflet, Vercel Blob, Vitest and `@firebase/rules-unit-testing`. Deployed on Vercel Hobby and Firebase Spark, with no payment method on either.

## How it is built

```
Browser ──pages, server actions──> Next.js on Vercel ──Admin SDK──> Firestore (europe-west4)
   │                                    │
   ├──sign-in──> Firebase Auth <────────┘ session cookies, custom claims
   └──own writes, checked by rules──> Firestore
GitHub Actions (hourly) ──POST /api/aforo, bearer secret──> Next.js
```

- **Sessions on the server.** The browser signs in with Firebase Auth and the server swaps the ID token for an `httpOnly` session cookie. `proxy.js` checks the cookie and the role before any protected page renders, and admin layouts check it again with revocation.
- **Roles as custom claims.** Only the server can set them, so nobody can raise their own role from the browser. The first version of this app allowed exactly that.
- **Firestore rules deny by default.** Every update lists the fields it may change, and the server writes anything that must not drift (levels, follows, resets, audit).
- **Public pages are Server Components** that read with the Admin SDK and cache for five minutes. Publishing revalidates the page, so a change shows up at once and visitors never open a real-time listener.
- **Free plans as a hard cost ceiling.** A gym page reads one summary document of its walls instead of every route, which took a visit from about 145 document reads to about 10.

The full design, with the data model, the decisions and what was rejected, is in [`docs/design.md`](docs/design.md). The product reasons are in [`docs/concept.md`](docs/concept.md).

## Run it

Requires Node.js 22 and a Firebase project of your own.

```bash
npm install
npm run dev          # http://localhost:3000
npm test             # unit tests (Vitest)
npm run test:rules   # Firestore rules tests on the emulator (needs Java 21)
npm run test:html    # build against the emulator and check the server HTML (needs Java 21)
npm run lint
```

Environment variables, in `.env.local`:

| Variable | Purpose |
|---|---|
| `NEXT_PUBLIC_FIREBASE_*` | Web app config of your Firebase project |
| `GOOGLE_APPLICATION_CREDENTIALS` | Path to a service account key, outside the repository (local) |
| `FIREBASE_SERVICE_ACCOUNT_BASE64` | The same key in base64 (Vercel) |
| `AFORO_INGEST_SECRET` | Shared secret of the occupancy endpoint, also a GitHub Actions secret |
| `BLOB_READ_WRITE_TOKEN` | Vercel Blob, only for the photo upload script |
| `CONTACTO_EMAIL` | Contact address shown on the privacy page |

`npm run dev:local` (Windows) runs the app against the Firestore emulator, so development does not spend the free read quota.

## Tests

- 123 unit tests: schemas, occupancy maths, grades, climber level, follows, calendars, the migration transforms, a message for every error code of the role actions, and the security helpers (same-origin check, audit retention, photo URLs).
- 91 rules and server tests on the Firestore emulator: each rule has a case that allows and one that denies, including the privilege escalation of the first version, account deletion and data export.
- A server HTML check: a build against the emulator fails if a prerendered page ships without its navigation, main content and heading.

## History

The first version (May 2026) was a coursework project: it worked, but anyone could make themselves an admin, read every user's email, or open the seed page. In December 2026 I rebuilt it to be public: new Firebase project in the EU, server sessions and claims, rules with tests, a narrower product without chat or posts, and a migration of the old data that kept only what could be verified.
