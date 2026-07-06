// ============================================================================
// approvalController.js
//
// The Commander/Chief-only approval queue (PRD Chapter 9.10). Every route
// here is gated by requireApprover (see routes/approvals.routes.js) --
// approval authority comes from holding a command position
// (Position.isCommandPosition), not from scope level.
// ============================================================================

const prisma = require('../config/prisma');
const pipeline = require('../core/engine/pipeline');
const { displayName } = require('../services/memberService');

// GET /api/approvals -- everything currently awaiting a decision.
async function listApprovals(req, res) {
  const approvalRequests = await prisma.approvalRequest.findMany({
    where: { approvalStatus: 'PendingApproval' },
    include: { event: { include: { member: true } } },
    orderBy: { createdAt: 'asc' },
  });

  const approvals = approvalRequests.map((approvalRequest) => ({
    id: approvalRequest.id,
    priority: approvalRequest.priority,
    createdAt: approvalRequest.createdAt,
    eventType: approvalRequest.event.eventType,
    module: approvalRequest.event.module,
    payload: approvalRequest.event.payload,
    member: approvalRequest.event.member
      ? { id: approvalRequest.event.member.id, name: displayName(approvalRequest.event.member) }
      : null,
  }));

  res.json({ approvals });
}

// POST /api/approvals/:id/approve
async function approve(req, res) {
  await pipeline.resolveApproval(req.params.id, 'approve', req.user.id);
  res.json({ status: 'approved' });
}

// POST /api/approvals/:id/reject  { reason? }
async function reject(req, res) {
  await pipeline.resolveApproval(req.params.id, 'reject', req.user.id, req.body.reason);
  res.json({ status: 'rejected' });
}

module.exports = { listApprovals, approve, reject };
