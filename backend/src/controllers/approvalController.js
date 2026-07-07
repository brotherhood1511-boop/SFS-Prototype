// ============================================================================
// approvalController.js
//
// The approval queue (PRD Chapter 9.10) -- now serves TWO kinds of pending
// requests:
//   - "legacy" (PT, Training): a single ApprovalRequest with no stages,
//     decidable by any Commander/Chief (req.scope.canApprove).
//   - "staged" (Recall Roster): an ApprovalRequest with a sequential
//     ApprovalStage chain, decidable by whoever currently owns a Pending
//     stage on it (req.scope.memberId matches that stage's approverMemberId)
//     -- see core/rules/recallInfoUpdated.js and
//     services/approvalChainService.js.
//
// listApprovals only ever returns items the CALLER can act on right now --
// a Flight Chief doesn't see a Recall Roster request still sitting at the
// Supervisor stage, the same way a Supervisor never saw the PT/Training
// queue at all before this change.
// ============================================================================

const prisma = require('../config/prisma');
const pipeline = require('../core/engine/pipeline');
const ApiError = require('../utils/ApiError');
const { displayName } = require('../services/memberService');

// GET /api/approvals -- everything the caller currently has a say in.
async function listApprovals(req, res) {
  const approvals = [];

  if (req.scope.canApprove) {
    const legacyRequests = await prisma.approvalRequest.findMany({
      where: { approvalStatus: 'PendingApproval', stages: { none: {} } },
      include: { event: { include: { member: true } } },
      orderBy: { createdAt: 'asc' },
    });
    approvals.push(...legacyRequests.map((ar) => ({
      id: ar.id,
      kind: 'legacy',
      priority: ar.priority,
      createdAt: ar.createdAt,
      eventType: ar.event.eventType,
      module: ar.event.module,
      payload: ar.event.payload,
      member: ar.event.member ? { id: ar.event.member.id, name: displayName(ar.event.member) } : null,
      currentStageRole: null,
      stages: null,
    })));
  }

  const stagedRequests = await prisma.approvalRequest.findMany({
    where: {
      approvalStatus: 'PendingApproval',
      stages: { some: { status: 'Pending', approverMemberId: req.scope.memberId } },
    },
    include: {
      event: { include: { member: true } },
      stages: { orderBy: { sequence: 'asc' } },
    },
    orderBy: { createdAt: 'asc' },
  });

  approvals.push(...stagedRequests.map((ar) => {
    const myStage = ar.stages.find((s) => s.status === 'Pending' && s.approverMemberId === req.scope.memberId);
    return {
      id: ar.id,
      kind: 'staged',
      priority: ar.priority,
      createdAt: ar.createdAt,
      eventType: ar.event.eventType,
      module: ar.event.module,
      payload: ar.event.payload,
      member: ar.event.member ? { id: ar.event.member.id, name: displayName(ar.event.member) } : null,
      currentStageRole: myStage.role,
      stages: ar.stages.map((s) => ({ id: s.id, sequence: s.sequence, role: s.role, status: s.status })),
    };
  }));

  approvals.sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt));
  res.json({ approvals });
}

// Shared by approve/reject below -- figures out whether this request is
// legacy or staged, checks the caller is actually allowed to decide it, and
// dispatches to the matching pipeline function. The caller never supplies a
// stage id -- which Pending stage (if any) belongs to them is derived
// server-side from req.scope.memberId, never trusted from the client.
async function decideApprovalRequest(req, decision) {
  const approvalRequest = await prisma.approvalRequest.findUnique({
    where: { id: req.params.id },
    include: { stages: true },
  });
  if (!approvalRequest) {
    throw new ApiError(404, 'Approval request not found.');
  }

  // req.body can be undefined for a bodyless POST (no Content-Type header
  // to match express.json() against) -- reason is optional either way.
  const reason = req.body?.reason;

  if (approvalRequest.stages.length === 0) {
    if (!req.scope.canApprove) {
      throw new ApiError(403, 'Only the Commander or Chief may approve or reject requests.');
    }
    return pipeline.resolveApproval(req.params.id, decision, req.user.id, reason);
  }

  const myStage = approvalRequest.stages.find(
    (s) => s.status === 'Pending' && s.approverMemberId === req.scope.memberId
  );
  if (!myStage) {
    throw new ApiError(403, 'You do not have a pending approval stage on this request.');
  }
  return pipeline.resolveStageDecision(req.params.id, myStage.id, decision, req.user.id, reason);
}

// POST /api/approvals/:id/approve
async function approve(req, res) {
  await decideApprovalRequest(req, 'approve');
  res.json({ status: 'approved' });
}

// POST /api/approvals/:id/reject  { reason? }
async function reject(req, res) {
  await decideApprovalRequest(req, 'reject');
  res.json({ status: 'rejected' });
}

module.exports = { listApprovals, approve, reject };
