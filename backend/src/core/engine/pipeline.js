// ============================================================================
// core/engine/pipeline.js
//
// Orchestrates the Core Engine stages in order (docs/PRD.md Chapter 7.3's
// diagram). This is the one file that knows the FULL sequence -- individual
// stage files (core/stages/*.js) only know how to do their one job.
//
//   run(event)
//     -> rulesEngine.evaluate(event)
//     -> requires approval?
//          yes: approvalEngine.createApprovalRequest(), event -> "pending_approval", STOP
//          no:  applyAndFinalize(event, result, actingUserId)
//
//   applyAndFinalize(event, result, actingUserId)
//     -> result.apply()                         (the actual database write)
//     -> auditEngine.record()
//     -> timelineEngine.append()
//     -> readinessEngine.recalculate()
//     -> notificationEngine.notify() (for each entry in result.notify)
//     -> event -> "processed"
//
//   resolveApproval(approvalRequestId, decision, approverUserId, reason)
//     -> approve: flip ApprovalRequest to Approved, then run applyAndFinalize
//     -> reject:  flip ApprovalRequest to Rejected, event -> "rejected", nothing applied
// ============================================================================

const prisma = require('../../config/prisma');
const rulesEngine = require('../stages/rulesEngine');
const approvalEngine = require('../stages/approvalEngine');
const auditEngine = require('../stages/auditEngine');
const timelineEngine = require('../stages/timelineEngine');
const readinessEngine = require('../stages/readinessEngine');
const notificationEngine = require('../stages/notificationEngine');
const ApiError = require('../../utils/ApiError');
const { EVENT_STATUSES, APPROVAL_STATUSES } = require('../../utils/constants');

async function applyAndFinalize(event, result, actingUserId) {
  const { oldValue, newValue } = await result.apply();

  await auditEngine.record(event, {
    userId: actingUserId,
    action: result.auditAction,
    affectedMemberId: event.memberId,
    oldValue,
    newValue,
  });

  await timelineEngine.append(event, {
    title: result.timelineTitle,
    description: result.timelineDescription,
    category: result.timelineCategory,
  });

  if (event.memberId) {
    await readinessEngine.recalculate(event.memberId);
  }

  for (const note of result.notify || []) {
    await notificationEngine.notify(note.memberId, {
      title: note.title,
      message: note.message,
      module: event.module,
    });
  }

  await prisma.event.update({
    where: { id: event.id },
    data: { status: EVENT_STATUSES.PROCESSED, processedAt: new Date() },
  });
}

async function run(event) {
  const result = await rulesEngine.evaluate(event);

  if (result.requiresApproval) {
    await approvalEngine.createApprovalRequest(event, {
      requestedByUserId: event.createdByUserId,
      priority: result.priority,
    });
    await prisma.event.update({
      where: { id: event.id },
      data: { status: EVENT_STATUSES.PENDING_APPROVAL },
    });
    return;
  }

  await applyAndFinalize(event, result, event.createdByUserId);
}

// Called by controllers/approvalController.js when a Commander or Chief
// approves or rejects a pending request.
async function resolveApproval(approvalRequestId, decision, approverUserId, reason) {
  const approvalRequest = await prisma.approvalRequest.findUnique({
    where: { id: approvalRequestId },
    include: { event: true },
  });

  if (!approvalRequest) {
    throw new ApiError(404, 'Approval request not found.');
  }
  if (approvalRequest.approvalStatus !== APPROVAL_STATUSES.PENDING_APPROVAL) {
    throw new ApiError(409, 'This request has already been resolved.');
  }

  if (decision === 'approve') {
    await prisma.approvalRequest.update({
      where: { id: approvalRequest.id },
      data: {
        approvalStatus: APPROVAL_STATUSES.APPROVED,
        approvedByUserId: approverUserId,
        approvedAt: new Date(),
      },
    });

    // Re-run the rule handler to get a fresh `apply()` function -- rule
    // handlers are stateless (they just describe the change based on the
    // event's stored payload), so calling evaluate() again here is
    // equivalent to reusing the one from when the event first came in.
    const result = await rulesEngine.evaluate(approvalRequest.event);
    await applyAndFinalize(approvalRequest.event, result, approverUserId);
  } else {
    await prisma.approvalRequest.update({
      where: { id: approvalRequest.id },
      data: {
        approvalStatus: APPROVAL_STATUSES.REJECTED,
        rejectedByUserId: approverUserId,
        rejectedAt: new Date(),
        reason,
      },
    });
    await prisma.event.update({
      where: { id: approvalRequest.event.id },
      data: { status: EVENT_STATUSES.REJECTED },
    });
  }

  return approvalRequest;
}

module.exports = { run, applyAndFinalize, resolveApproval };
