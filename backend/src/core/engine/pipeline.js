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
const { EVENT_STATUSES, APPROVAL_STATUSES, APPROVAL_STAGE_STATUSES } = require('../../utils/constants');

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
    // A rule handler that returns `approvalChain` (currently only
    // recallInfoUpdated.js) wants the new sequential multi-stage flow
    // instead of the legacy single-tier one -- see approvalEngine.js's
    // createSequentialApprovalRequest.
    if (result.approvalChain) {
      const { approvalRequest, fullyResolved } = await approvalEngine.createSequentialApprovalRequest(event, {
        requestedByUserId: event.createdByUserId,
        priority: result.priority,
        chain: result.approvalChain,
      });

      if (fullyResolved) {
        // Every stage auto-resolved (skipped or auto-endorsed) at creation
        // -- no human needs to act, so apply the change immediately instead
        // of leaving the event sitting in "pending_approval" forever.
        await prisma.approvalRequest.update({
          where: { id: approvalRequest.id },
          data: {
            approvalStatus: APPROVAL_STATUSES.APPROVED,
            approvedByUserId: event.createdByUserId,
            approvedAt: new Date(),
          },
        });
        await applyAndFinalize(event, result, event.createdByUserId);
        return;
      }

      await prisma.event.update({
        where: { id: event.id },
        data: { status: EVENT_STATUSES.PENDING_APPROVAL },
      });
      return;
    }

    // Legacy single-tier path -- PT/Training. Unchanged.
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

// Called by controllers/approvalController.js when someone decides a
// single ApprovalStage on a multi-stage (Recall Roster) request -- the
// staged sibling of resolveApproval() above, which handles legacy
// single-tier requests instead.
//
// The escalation rule lives here: approving stage N also marks every still-
// Pending stage with a LOWER sequence as Skipped (superseded) -- a higher
// authority acting doesn't have to wait for a stalled lower stage. Stages
// with a HIGHER sequence are left alone and still required. A Rejected at
// any stage rejects the whole request immediately, same as the legacy path.
async function resolveStageDecision(approvalRequestId, stageId, decision, approverUserId, reason) {
  const approvalRequest = await prisma.approvalRequest.findUnique({
    where: { id: approvalRequestId },
    include: { event: true, stages: true },
  });

  if (!approvalRequest) {
    throw new ApiError(404, 'Approval request not found.');
  }
  if (approvalRequest.approvalStatus !== APPROVAL_STATUSES.PENDING_APPROVAL) {
    throw new ApiError(409, 'This request has already been resolved.');
  }

  const stage = approvalRequest.stages.find((s) => s.id === stageId);
  if (!stage) {
    throw new ApiError(404, 'Approval stage not found on this request.');
  }
  if (stage.status !== APPROVAL_STAGE_STATUSES.PENDING) {
    throw new ApiError(409, 'This stage has already been decided.');
  }

  if (decision === 'approve') {
    await prisma.$transaction([
      prisma.approvalStage.update({
        where: { id: stage.id },
        data: { status: APPROVAL_STAGE_STATUSES.APPROVED, decidedByUserId: approverUserId, decidedAt: new Date() },
      }),
      prisma.approvalStage.updateMany({
        where: { approvalRequestId, sequence: { lt: stage.sequence }, status: APPROVAL_STAGE_STATUSES.PENDING },
        data: {
          status: APPROVAL_STAGE_STATUSES.SKIPPED,
          decidedByUserId: approverUserId,
          decidedAt: new Date(),
          reason: 'Auto-skipped: superseded by a higher-level approval.',
        },
      }),
    ]);

    const refreshedStages = await prisma.approvalStage.findMany({ where: { approvalRequestId } });
    const allTerminal = refreshedStages.every(
      (s) => s.status === APPROVAL_STAGE_STATUSES.APPROVED || s.status === APPROVAL_STAGE_STATUSES.SKIPPED
    );

    if (allTerminal) {
      await prisma.approvalRequest.update({
        where: { id: approvalRequestId },
        data: { approvalStatus: APPROVAL_STATUSES.APPROVED, approvedByUserId: approverUserId, approvedAt: new Date() },
      });
      const result = await rulesEngine.evaluate(approvalRequest.event);
      await applyAndFinalize(approvalRequest.event, result, approverUserId);
    }
    // else: a higher-sequence stage is still Pending -- leave the request
    // as PendingApproval, nothing applied yet.
  } else {
    await prisma.approvalStage.update({
      where: { id: stage.id },
      data: { status: APPROVAL_STAGE_STATUSES.REJECTED, decidedByUserId: approverUserId, decidedAt: new Date(), reason },
    });
    await prisma.approvalRequest.update({
      where: { id: approvalRequestId },
      data: { approvalStatus: APPROVAL_STATUSES.REJECTED, rejectedByUserId: approverUserId, rejectedAt: new Date(), reason },
    });
    await prisma.event.update({
      where: { id: approvalRequest.event.id },
      data: { status: EVENT_STATUSES.REJECTED },
    });
  }

  return approvalRequest;
}

module.exports = { run, applyAndFinalize, resolveApproval, resolveStageDecision };
