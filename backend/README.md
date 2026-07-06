# Persona -- Backend

Express + Prisma (SQLite) backend for Persona, the squadron readiness/personnel management prototype (see `../docs/PRD.md` and `../docs/vision.md` for the full product spec).

## Quickstart

```bash
npm install
cp .env.example .env          # only if .env doesn't already exist
npx prisma migrate dev        # creates prisma/dev.db from prisma/schema.prisma
npm run seed                  # populates it with a full demo squadron
npm run dev                   # starts the API on http://localhost:4000
```

`npm run seed` is safe to re-run any time -- it wipes and recreates the demo data from scratch (see `prisma/seed.js`).

## What's here

- **`prisma/schema.prisma`** -- the full data model (hierarchy, positions, assignments, and the Core Engine's `Event`/`ApprovalRequest`/`AuditLog`/`TimelineEntry`/`Notification` tables). SQLite has no native enum type, so status/type fields are plain strings -- see `src/utils/constants.js` for the allowed values of each.
- **`src/services/permissionService.js`** -- the Permission Engine. Computes a member's visibility scope (Self/Team/Flight/Squadron) fresh from their *currently active* positions on every request, so an expired Acting/Temporary position stops granting access automatically.
- **`src/core/`** -- the Core Engine (PRD Chapter 7): every event goes `rulesEngine` → (`approvalEngine` if it needs sign-off, otherwise straight through) → `auditEngine` → `timelineEngine` → `readinessEngine` → `notificationEngine`. There's no external queue (no Redis/BullMQ) -- the `Event` table itself is the queue; `core/engine/worker.js` processes events immediately after they're written and also sweeps for anything stuck in `pending` on a timer, so it survives a server restart mid-processing.
- **`src/routes/`** -- `auth` (persona-picker login), `dashboard` (role-scoped summary), `org` (the expandable tree), `members` (drill-down, scope-checked), `events` (submit a PT score / inspect the queue), `approvals` (Commander/Chief-only decision queue).

## Auth model

Login is a one-click "persona picker" (`GET /api/auth/personas` lists every seeded demo user; `POST /api/auth/login { userId }` issues a JWT) -- there's no password anywhere, since this prototype only ever runs against fictional data (see `../docs/vision.md`'s scope notes). The JWT itself only carries `{ userId, memberId }`; scope/permissions are always recomputed live rather than cached in the token.

## Demo data

`prisma/seed.js` creates the 375th Security Forces Squadron: a full command staff, three flights (Alpha/Bravo/Charlie) each with a Flight Chief and Supervisor(s), an Acting-position example, a mission with a temporary supervisor reassignment, and one PT score already sitting in the Commander/Chief's approval queue so there's something to act on immediately after logging in.
