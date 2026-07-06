# Persona -- Frontend

React + Vite frontend for Persona, the squadron readiness/personnel management prototype (see `../docs/PRD.md` and `../docs/vision.md` for the full product spec).

## Quickstart

The backend must be running first (see `../backend/README.md`). Then:

```bash
npm install
npm run dev
```

Visit the URL Vite prints (typically http://localhost:5173). You'll land on a login screen showing one card per seeded demo user -- click any card to log in as that person, no password required (this is a prototype with fictional data only; see `../docs/vision.md`).

`.env` points the frontend at the backend API (`VITE_API_URL`, defaults to `http://localhost:4000/api`) -- change it there if the backend runs somewhere else.

## What's here

- `src/api/` -- one file per backend resource (`auth`, `dashboard`, `members`, `approvals`, `events`), all going through the shared `client.js` fetch wrapper.
- `src/context/AuthContext.jsx` -- holds the logged-in user's token, persisted to `localStorage`.
- `src/pages/` -- one component per route: `LoginPage` (persona picker), `DashboardPage` (role-scoped, branches on the server-computed `scope.level`), `MemberDetailPage` (org-tree drill-down), `ApprovalsPage` (Commander/Chief queue).
- `src/components/OrgTree.jsx` / `OrgTreeNode.jsx` -- the recursive Squadron ▶ Flight ▶ Supervisor ▶ Member tree.

The frontend never decides what a user is allowed to see -- it only lays out whatever the backend's Permission Engine already scoped down for them. See `../backend/README.md` for how that works.

## Linting

```bash
npm run lint
```
