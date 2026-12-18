# Hack the Nest 2023

## Overview

This September, Hack the Nest invites 300 young developers on the east
coast to a 36-hour hackathon in the heart of the DMV area. Our team has
been working tirelessly alongside our administration to pack our
schedule to the brim with educational workshops, exciting side events,
and exotic prizes. Whether it’s ping-pong without paddles or
late-night debugging with cookies, our ultimate goal is to host an
unforgettable experience for an audience of hackers normally barred
from hackathons. This website serves as both an informational asset to potential participants and sponsors, as well as an event management tool for organizers.

## Tech Stack

| Technology  |          Purpose          |
| :---------: | :-----------------------: |
|    MySQL    |           DBMS            |
|   Next.js   | Full Stack Meta Framework |
|  React.js   |    Frontend Framework     |
|   Node.js   |      Backend Runtime      |
| TailwindCSS |       CSS Framework       |
|   Prisma    |            ORM            |
|  NextAuth   |      Authentication       |
|  Postmark   |     Email Automation      |
|   Vercel    |     Hosting Platform      |

## Sourcing Documentation

### Libraries

- [MySQL](https://dev.mysql.com/doc/)
- [Next.js](https://nextjs.org/docs/getting-started)
- [React.js](https://reactjs.org/docs/getting-started.html)
- [Node.js](https://nodejs.org/en/docs/)
- [TailwindCSS](https://tailwindcss.com/docs/installation)
- [Prisma](https://www.prisma.io/docs)
- [Postmark](https://postmarkapp.com/developer)
- [NextAuth](https://next-auth.js.org/getting-started/example)
- [autoprefixer](https://github.com/postcss/autoprefixer)
- [classnames](https://github.com/JedWatson/classnames)
- [postcss](https://github.com/postcss/postcss)
- [react-select](https://react-select.com/home)

### Development

- [ESLint](https://eslint.org/docs/user-guide/configuring/)
- [Prettier](https://prettier.io/docs/en/index.html)

### Images

- [Social Media Icons](https://fontawesome.com/docs)

## Event registration rollout

Use the repository's Prisma 5 CLI via `pnpm exec prisma`. Keep the MySQL URLs
in the ignored root `.env`. VS Code uses the Prisma extension's compatible
language server for this schema. Never point a shadow database at participant data.

The first release needs a coordinated cutover. The Vercel build checks
migration status and fails on pending migrations. It no longer runs migrations.

1. **Prepare.** Rehearse against an isolated MySQL database. Before touching
   the shared database, pause writes on every old deployment (including dashboard
   visits, autosaves and admin jobs), take a snapshot and verify it restores.
   Record counts for User, HackerApp, VolunteerApp and each completion item.
2. **Copy and verify.** With the target confirmed, run `pnpm exec prisma migrate deploy`.
   This creates the event tables and copies the historical records in a transaction.
   Run `node prisma/verify-legacy.cjs` before any new users register. Expect zero
   mismatches, matching counts and an empty, closed 2027 event. The check compares
   every application field, completion flag, RSVP, QR code and check-in.
   If checks fail, keep writes paused and investigate. The original tables remain
   intact. Before any new writes, the previous release can still read those tables.
   Never reset the shared database or replay the import over an existing copy.
3. **Switch releases.** Deploy with `CURRENT_EVENT_YEAR=2027` (the default).
   Retire the previous writers. Verify sign-in, dashboard and admin counts before
   setting the event's `registrationOpen` to true. After new writes, preserve the
   new tables and reconcile changes before rolling back. Restoring an old snapshot
   alone would lose new submissions.

The legacy event has no assigned year. Shared completion times cannot establish
individual submission dates, so historical timestamps remain null. Admin users
and email endpoints default to the configured year and accept `?year=legacy`
or a four-digit year. The users endpoint returns registrations with `userEmail`
and both applications. The incomplete list contains hacker drafts only.

For another year, insert a closed Event with a unique year and name, update
`CURRENT_EVENT_YEAR`, and redeploy. Public event copy and dates are still
maintained separately. Do not rerun the historical import.
