# SFS-Prototype

**Persona** -- a prototype readiness and administrative management platform for Security Forces, designed to streamline personnel tracking, requirements, orders, notifications, reporting, and squadron workflows. Built against fictional demo data only -- see `docs/vision.md` for the full scope and `docs/PRD.md` for the product spec.

## Quickstart

One-time setup (creates the database and seeds demo data):

```bash
npm run install:all      # installs both backend/ and frontend/'s dependencies
cd backend
npx prisma migrate dev
npm run seed
cd ..
```

Then, from the repo root, one command starts both servers together:

```bash
npm run dev              # backend on http://localhost:4000, frontend on http://localhost:5173
```

Open the frontend URL and log in as any seeded demo user -- no password needed. See `backend/README.md` and `frontend/README.md` for what's inside each.

<details>
<summary>Running them separately instead</summary>

```bash
# Terminal 1 -- backend (Express + Prisma/SQLite)
cd backend
npm run dev            # http://localhost:4000

# Terminal 2 -- frontend (React + Vite)
cd frontend
npm run dev             # http://localhost:5173
```

</details>
