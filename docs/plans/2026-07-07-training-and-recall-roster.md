# Training Module — Core Engine Implementation Plan

## Context

Persona's "Foundation milestone" proved the Core Engine architecture (Event → Rules Engine → Approval Engine → Audit Engine → Timeline Engine → Notification Engine) end-to-end for exactly one event type, `PT_RECORDED`. Per the project vision, every module (PT, Training, Orders, Missions) is meant to be driven by this same shared engine. Training is the next logical milestone: it already has placeholder schema/seed data (`TrainingRequirement`, `MemberTraining`) and a reserved `EVENT_TYPES.TRAINING_COMPLETED` constant, but no rule handler, no dispatch registration, and no route/UI to submit or view it — it's inert scaffolding. This plan wires Training through the real pipeline the same way PT was done, so a supervisor can submit a training completion, it flows through approval (when required), and updates a member's record for real.

Two exploration passes and one design pass confirmed the plan below against the actual files (line numbers verified by direct reads, not just agent reports).

## Key design decisions

1. **`requiresApproval` is dynamic**, read from `TrainingRequirement.requiresApproval` — unlike PT which hardcodes `true`, because the schema already models per-requirement approval policy and ignoring it would waste an existing field.
2. **`apply()` does find-then-update-or-create on `MemberTraining`**, keyed by `(memberId, trainingRequirementId)` — not an always-insert like `PTRecord`, because `MemberTraining` is "one row per (member, requirement), updated over time" (per its own schema comment).
3. **Route split matches existing precedent, not one new mega-file**: event submission joins `events.routes.js`/`eventsController.js` (exact PT mirror); a member's training history joins `members.routes.js`/`memberController.js` (mirrors `getMemberDetail`'s visibility gate); a small new `training.routes.js`/`trainingController.js` handles only the non-member-scoped `GET /requirements` reference-data list.
4. **NavBar's Training link is unconditional** (not gated like Approvals) — submitting/viewing training is scope-visibility-based, not a command-position privilege.
5. Per project preference, new code should be **generously commented**, matching the style already in `ptRecorded.js`/`rulesEngine.js`/`constants.js` (explaining *why*, referencing PRD chapters where relevant).

## Backend changes

**`backend/src/utils/constants.js`** — add and export `TRAINING_STATUSES` mirroring `READINESS_STATUSES`, using the strings already documented in the `MemberTraining.status` schema comment (line 455): `NotStarted, InProgress, PendingApproval, Complete, DueSoon, Overdue, Waived, Exempt`. Optionally extend `READINESS_COLORS` with entries for these too (frontend's `ReadinessBadge` already degrades gracefully without it, so this is cosmetic polish only).

**`backend/src/core/rules/trainingCompleted.js`** (new) — structural mirror of `ptRecorded.js`:
- `evaluate(event)` reads `{ trainingRequirementId, completedDate }` from `event.payload`, looks up the `TrainingRequirement` (needs `name`, `recurrenceDays`, `requiresApproval`).
- Returns `{ requiresApproval: requirement.requiresApproval, priority: 'Normal', auditAction: 'Training completion recorded', timelineTitle: 'Training Completed', timelineDescription, timelineCategory: 'Training', notify, apply() }`.
- `apply()`: computes `completed = new Date(completedDate)`, `expiration = recurrenceDays ? addDays(completed, recurrenceDays) : null` (reuse the same `addDays` helper pattern from `ptRecorded.js:26-30`); `findFirst` the existing `MemberTraining` row by `{ memberId: event.memberId, trainingRequirementId }`; `update` it to `status: TRAINING_STATUSES.COMPLETE` + `completedDate`/`dueDate`/`expirationDate` if found, else `create` one (with `assignedDate: completed`); returns `{ oldValue, newValue }` status strings for the audit log, same as PT.

**`backend/src/core/stages/rulesEngine.js`** — two-line addition: import `trainingCompleted`, add `[EVENT_TYPES.TRAINING_COMPLETED]: trainingCompleted` to the `handlers` map (currently lines 12-20).

**`backend/src/controllers/eventsController.js`** — add `submitTrainingCompletion`, cloning `submitPtRecord` (lines 21-48): validate `{ memberId, trainingRequirementId, completedDate? }`; `permissionService.isMemberVisible(req.scope, memberId)` 403 gate; look up the `TrainingRequirement` for its `name`/`requiresApproval` (404 if missing) to embed a human-readable `trainingRequirementName` in the payload (so the approvals UI never needs a separate lookup); `eventBus.writeEvent({ eventType: EVENT_TYPES.TRAINING_COMPLETED, module: 'Training', memberId, createdByUserId: req.user.id, payload: { trainingRequirementId, trainingRequirementName, completedDate: completedDate || new Date().toISOString() } })`; 201 response mirroring PT's shape. Export alongside existing functions.

**`backend/src/routes/events.routes.js`** — add `router.post('/training-completed', asyncHandler(eventsController.submitTrainingCompletion));` after the existing `pt-record` line.

**`backend/src/controllers/trainingController.js`** (new) — `listRequirements(req, res)`: `prisma.trainingRequirement.findMany({ orderBy: { name: 'asc' } })`, `res.json({ requirements })`. No visibility gate — requirement definitions aren't member-scoped.

**`backend/src/routes/training.routes.js`** (new) — same `authenticate, attachScope` boilerplate as other route files; `router.get('/requirements', asyncHandler(trainingController.listRequirements));`

**`backend/src/routes/index.js`** — mount the new router: `router.use('/training', require('./training.routes'));`

**`backend/src/controllers/memberController.js`** — add `getMemberTrainingHistory(req, res)`: same `isMemberVisible` gate as `getMemberDetail`; `prisma.memberTraining.findMany({ where: { memberId: id }, include: { trainingRequirement: true }, orderBy: { dueDate: 'desc' } })`; `res.json({ history })`. Add `prisma` import if not already present in this file.

**`backend/src/routes/members.routes.js`** — add `router.get('/:id/training', asyncHandler(memberController.getMemberTrainingHistory));` after the existing `:id` route (line 15).

**`backend/prisma/seed.js`** — replace the current hand-fabricated `TRAINING_COMPLETED` `Event`/`AuditLog`/`TimelineEntry` block (~lines 432-463, which bypasses `eventBus`/pipeline entirely because no handler existed) with a real `eventBus.writeEvent(...)` call now that the handler is real, using the same payload shape. Keep the pre-existing `TrainingRequirement` + per-member `MemberTraining` cycling rows as baseline data. Optionally seed a second `TrainingRequirement` (e.g. "Self-Aid & Buddy Care", `requiresApproval: false`) so the demo shows both the approval-required and auto-processed paths, and gives the submission form's dropdown more than one option.

## Frontend changes

- **`frontend/src/api/events.js`** — add `submitTrainingCompletion({ memberId, trainingRequirementId, completedDate }, token)` → `POST /events/training-completed`.
- **`frontend/src/api/training.js`** (new) — `listTrainingRequirements(token)` → `GET /training/requirements`.
- **`frontend/src/api/members.js`** — add `getMemberTrainingHistory(id, token)` → `GET /members/:id/training`.
- **`frontend/src/components/SubmitTrainingCompletionForm.jsx`** (new) — structural clone of `SubmitPtScoreForm.jsx`: props `{ teamMembers, requirements, onSubmitted }`, local state per field, same inline `status {type, message}` pattern.
- **`frontend/src/pages/TrainingPage.jsx`** (new) — mirrors `DashboardPage.jsx`'s scope-branch structure: fetches `dashboardApi.getMyDashboard` (reuse, already returns scope/teamMembers/orgTree) + `trainingApi.listTrainingRequirements`; Team scope renders the submission form + team list with training-status badges; Flight/Squadron scope renders existing `OrgTree`; same loading/error/`NavBar` scaffolding as other pages.
- **`frontend/src/App.jsx`** — add `<Route path="/training" element={<TrainingPage />} />` inside the `<ProtectedRoute>` block.
- **`frontend/src/components/NavBar.jsx`** — add an unconditional `<Link to="/training">Training</Link>`, next to Dashboard.
- **`frontend/src/pages/MemberDetailPage.jsx`** — add a second independent fetch (own state, separate from the member fetch) for `getMemberTrainingHistory`; render a new `TrainingHistoryTable` below the existing `ReadinessCard`, same loading/error-inline convention.
- **`frontend/src/components/TrainingHistoryTable.jsx`** (new) — presentational only: takes `history` prop, renders a table (Requirement / Status via `ReadinessBadge` / Assigned / Due / Completed / Expiration), empty-state message if none.
- **`frontend/src/components/ApprovalQueueTable.jsx`** — extend `formatPayload` (lines 63-68) with a Training branch before the fallback: `if (payload && payload.trainingRequirementId) return `Training: ${payload.trainingRequirementName || payload.trainingRequirementId}`;`
- **`frontend/src/App.css`** — add one new `/* ---- Training ---- */` section reusing existing tokens/classnames (`.team-list`, `.approval-table`-style rules) rather than inventing new ones.

---

# Increment 2 — Self-Service Recall Roster with a Multi-Stage Approval Chain

## Context

The Training module above (and the read-only Recall Roster view built alongside it) are done and verified. The user then asked for a way to actually populate Sophia Bennett's blank Recall Roster entry through the UI, which surfaced a bigger, explicit requirement: Recall Roster info should be **member self-submitted** (not supervisor-submitted, unlike PT/Training) and go through a **real sequential 4-stage approval chain** — Supervisor → Flight Chief → Chief → Commander — resolved against the submitting member's own chain of command, rather than the single-tier "any Commander or Chief" model everything else uses. The user also asked for PT to gain a member self-submission option (staying single-tier), and for higher-stage approvers to be able to act early if a lower stage is stalled (escalation), which also resolves the earlier stage as superseded.

This is a new capability for the Core Engine's Approval Engine — the existing single ApprovalRequest-per-event model (decided by any Commander/Chief) stays completely untouched for PT/Training; a new parallel `ApprovalStage` concept is added that only Recall Roster uses.

## Confirmed design decisions

1. **Self-only submission**: `submitRecallInfo` rejects any `memberId` other than the caller's own (`req.scope.memberId`) — stricter than `isMemberVisible`, which would also allow a supervisor to act for a subordinate.
2. **Chain resolution is live, not cached**: `approvalChainService.resolveRecallRosterChain(memberId)` queries active `SupervisorAssignment`/`MemberPosition` rows at request time, mirroring `permissionService.computeScope`'s existing live-query style.
3. **Auto-skip**: a stage with no active position-holder is marked `Skipped` at creation.
4. **Auto-endorse**: if the submitting member IS the resolved approver for a stage (e.g. a Flight Chief submitting their own info), that stage is marked `Approved` at creation, attributed to them.
5. **Escalation/supersede**: any stage's approver can approve at any time regardless of lower-sequence stages; doing so also flips any still-`Pending` lower-sequence stages to `Skipped`. A `Rejected` at any stage immediately rejects the whole request. The request only fully resolves (triggering `apply()`) once every stage is terminal (`Approved`/`Skipped`).
6. **PT stays single-tier**: members get a second, self-only instance of the *existing* `SubmitPtScoreForm` (reusing it unmodified via a one-element `teamMembers` array) — no backend or approval-model change for PT at all.
7. **Approvals queue only shows what's currently actionable by the viewer** (their own pending stage, or legacy items if they hold a command position) — not upcoming stages they'll only reach later.

## Backend changes

**`backend/prisma/schema.prisma`** — add `ApprovalStage` model (`approvalRequestId→ApprovalRequest`, `sequence Int`, `role String`, `approverMemberId String?→Member`, `status String @default("Pending")`, `decidedByUserId`, `decidedAt`, `reason`, `@@unique([approvalRequestId, sequence])`), a `stages ApprovalStage[]` relation on `ApprovalRequest`, and the inverse `approvalStages ApprovalStage[]` on `Member`. Run `npx prisma migrate dev --name add_approval_stages` in `backend/`.

**`backend/src/utils/constants.js`** — add `APPROVAL_STAGE_ROLES` (`Supervisor|FlightChief|Chief|Commander`), `APPROVAL_STAGE_STATUSES` (`Pending|Approved|Rejected|Skipped`), and `EVENT_TYPES.RECALL_INFO_UPDATED`.

**`backend/src/services/approvalChainService.js`** (new) — `resolveRecallRosterChain(memberId)` resolves the 4-entry ordered chain: Stage 1 Supervisor via `SupervisorAssignment.findFirst({memberId, isActive:true, assignmentType:'Home'})`; Stage 2 Flight Chief via the member's active `MemberFlightAssignment` → active `MemberPosition` where `position.name==='Flight Chief'` and `scopeId===flightId` (when multiple active holders exist, e.g. an Acting position layered on a Primary one, prefer Acting/Temporary — this is real seed data today for Alpha flight); Stages 3–4 Chief/Commander via active `MemberPosition` where `position.name` matches and `member.squadronId` equals the submitter's squadron (Chief/Commander positions aren't flight-scoped, so filter through the position-holder's own squadron membership, not `scopeId`). Returns `approverMemberId: null` for any stage nobody currently holds.

**`backend/src/core/stages/approvalEngine.js`** — add `createSequentialApprovalRequest(event, {requestedByUserId, priority, chain})`: creates the `ApprovalRequest` row, then one `ApprovalStage` row per chain entry applying auto-skip/auto-endorse immediately, and returns `{approvalRequest, stages, fullyResolved}` (`fullyResolved` = every stage is `Approved`/`Skipped`, i.e. no real human needs to act at all). Leave the existing `createApprovalRequest` untouched.

**`backend/src/core/engine/pipeline.js`** — `run()`: if `result.approvalChain` is present, call `createSequentialApprovalRequest` instead of the legacy path; if `fullyResolved`, mark the `ApprovalRequest` Approved and call `applyAndFinalize` immediately instead of stopping at `pending_approval`. The existing legacy branch (no `approvalChain`) and `resolveApproval` function are **byte-for-byte unchanged** — PT/Training keep working exactly as today. Add a new `resolveStageDecision(approvalRequestId, stageId, decision, approverUserId, reason)`: on approve, wraps in `prisma.$transaction` — marks the target stage `Approved`, and marks every still-`Pending` stage with a lower `sequence` as `Skipped` (the escalation rule); if all stages are now terminal, flips the `ApprovalRequest` to `Approved` and calls `applyAndFinalize` (re-running `rulesEngine.evaluate` for a fresh `apply()`, same pattern as `resolveApproval`); otherwise leaves it `PendingApproval`. On reject, marks that stage `Rejected` and immediately rejects the whole request, same semantics as the legacy path.

**`backend/src/core/rules/recallInfoUpdated.js`** (new) — mirrors `trainingCompleted.js`'s shape: `evaluate(event)` reads `{primaryPhone, secondaryPhone}`, calls `approvalChainService.resolveRecallRosterChain(event.memberId)`, returns the standard rule-handler shape plus `approvalChain: chain`. `apply()` finds-or-creates the member's `RecallRoster` row, updates `primaryPhone`/`secondaryPhone`/`lastVerifiedDate: new Date()`. Register in `rulesEngine.js`'s `handlers` map.

**`backend/src/controllers/eventsController.js`** — add `submitRecallInfo(req,res)`: validates body, enforces `memberId === req.scope.memberId` (self-only, 403 otherwise), calls `eventBus.writeEvent({eventType: RECALL_INFO_UPDATED, module:'RecallRoster', memberId: req.scope.memberId, ...})`. Add route `POST /events/recall-info` in `events.routes.js`.

**`backend/src/routes/approvals.routes.js`** — drop the blanket `requireApprover` (Supervisors/Flight Chiefs now legitimately need access for their own stage); keep just `authenticate, attachScope`, with authorization moved into the controller per-item.

**`backend/src/controllers/approvalController.js`** — `listApprovals` now unions two sets: legacy `ApprovalRequest`s with no stages (`stages: {none: {}}`, shown only if `req.scope.canApprove`) and staged requests where the caller owns a currently-`Pending` stage (`stages: {some: {status:'Pending', approverMemberId: req.scope.memberId}}`), each item tagged with `kind`, and staged items include `currentStageRole`/`stages` summary for display. `approve`/`reject` — request/response shape stays identical to today (`{reason?}` in, `{status}` out); the controller determines legacy-vs-staged from the target `ApprovalRequest.stages.length`, and for staged requests derives which `ApprovalStage` the caller may decide from `req.scope.memberId` server-side (never trusts a client-supplied stage id), then calls `pipeline.resolveStageDecision`.

## Frontend changes

- **`frontend/src/api/events.js`** — add `submitRecallInfo({memberId, primaryPhone, secondaryPhone}, token)` → `POST /events/recall-info`.
- **`frontend/src/components/SubmitRecallInfoForm.jsx`** (new) — same shape as `SubmitPtScoreForm.jsx` but self-only: takes `memberId` directly (no picker), fields for `primaryPhone`/`secondaryPhone`.
- **`frontend/src/pages/DashboardPage.jsx`** — render `<SubmitRecallInfoForm memberId={member.id} onSubmitted={load}/>` unconditionally (every member, any scope) near their own `ReadinessCard`; also add a second, self-only `<SubmitPtScoreForm teamMembers={[{id: member.id, name: 'Myself'}]} onSubmitted={load}/>` — the existing component needs no changes, its prop contract already supports this. Give the two PT form instances (self vs. team) distinct headings.
- **`frontend/src/components/ApprovalQueueTable.jsx`** — extend `formatPayload` with a Recall Roster branch (`payload.primaryPhone`/`secondaryPhone` present → `"Recall info: <primary> / <secondary>"`); add a stage-progress display for staged items (e.g. `stages.map(s => \`${s.role}: ${s.status}\`).join(' → ')`) and label the Approve button with `currentStageRole` when present. No new gating logic needed — `listApprovals` already only returns items the viewer can act on.
- **`frontend/src/components/NavBar.jsx`** — make the "Approvals" link unconditional (like Training already is), since Supervisors/Flight Chiefs can now have actionable items too, not just Commander/Chief.

## Verification

1. `npx prisma migrate dev --name add_approval_stages` in `backend/`, then `npm run seed`.
2. Log in as **Sophia Bennett** (blank slate) → submit her own recall info via the new self-only form → confirm it creates a real 4-stage chain (Angela Kim → Brian Delgado → Robert Ellison → Denise Whitfield, none auto-skipped/endorsed since she's a plain Member with a real supervisor and flight chief).
3. Log in as **Angela Kim** (Sophia's supervisor) → `/approvals` → confirm the request appears labeled "Supervisor" stage → approve it → confirm it moves to Flight Chief (Brian Delgado) and disappears from Angela's queue.
4. **Escalation test**: instead of Brian Delgado approving next, log in as **Robert Ellison** (Chief, stage 3) → confirm the request already shows in his queue (not gated by earlier stages) → approve it → confirm Brian Delgado's Flight-Chief stage flips to `Skipped` and the request now sits waiting on Commander (Denise Whitfield) only.
5. Log in as **Denise Whitfield** (Commander) → approve → confirm the whole request resolves: `RecallRoster` row for Sophia now has real `primaryPhone`/`secondaryPhone`/`lastVerifiedDate`, a matching `AuditLog`/`TimelineEntry`/`Notification` exist, and it no longer appears in anyone's queue.
6. **Auto-skip/auto-endorse test**: log in as a Flight Chief (e.g. Brian Delgado) → submit his own recall info → confirm the resulting request's Supervisor stage is `Skipped` and Flight Chief stage is already `Approved` at creation, leaving only Chief/Commander pending.
7. **Reject test**: submit another recall info request, reject it at any stage → confirm the whole request is `Rejected` and the `RecallRoster` row is unchanged.
8. Confirm PT still works exactly as before (Supervisor-submits, single Commander/Chief approval, no stages) — regression check on the untouched legacy path. Then confirm the new self-submit PT control works: log in as any member, submit your own PT score via the new "My PT Score" control, confirm it still lands in the single-tier Approvals queue.
