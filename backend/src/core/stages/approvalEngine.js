// ============================================================================
// core/stages/approvalEngine.js
//
// The "Approval Engine" from docs/PRD.md Chapter 7.4. Creating the request
// is all this file does -- actually resolving one (approve/reject) is
// orchestrated by core/engine/pipeline.js's resolveApproval()/
// resolveStageDecision(), since approving something means re-running the
// rest of the pipeline (audit/timeline/readiness/notification), not just
// flipping a status.
//
// Two ways to create a request:
//   createApprovalRequest()           -- legacy single-tier (PT, Training):
//                                         any Commander or Chief decides it.
//   createSequentialApprovalRequest() -- multi-stage (Recall Roster today):
//                                         creates one ApprovalStage row per
//                                         chain entry, applying the
//                                         auto-skip/auto-endorse rules
//                                         immediately.
// ============================================================================

const prisma = require('../../config/prisma');
const { APPROVAL_STATUSES, APPROVAL_STAGE_STATUSES } = require('../../utils/constants');

async function createApprovalRequest(event, { requestedByUserId, priority }) {
  return prisma.approvalRequest.create({
    data: {
      eventId: event.id,
      requestedByUserId,
      approvalStatus: APPROVAL_STATUSES.PENDING_APPROVAL,
      priority: priority || 'Normal',
    },
  });
}

// `chain` is the ordered [{sequence, role, approverMemberId}] array a rule
// handler computed (see services/approvalChainService.js). Each entry
// becomes an ApprovalStage row, resolved immediately:
//   - no approverMemberId          -> Skipped (nobody holds that position)
//   - approverMemberId === the submitting member -> Approved (auto-endorsed;
//     they already attested to this by submitting it themselves)
//   - otherwise                    -> Pending
// Returns fullyResolved: true when every stage ended up Approved/Skipped,
// meaning no human needs to act at all -- pipeline.js applies the change
// immediately in that case instead of waiting.
async function createSequentialApprovalRequest(event, { requestedByUserId, priority, chain }) {
  const submitterMemberId = event.memberId;
  const now = new Date();

  const approvalRequest = await prisma.approvalRequest.create({
    data: {
      eventId: event.id,
      requestedByUserId,
      approvalStatus: APPROVAL_STATUSES.PENDING_APPROVAL,
      priority: priority || 'Normal',
    },
  });

  const stagesData = chain.map((stage) => {
    if (!stage.approverMemberId) {
      return {
        approvalRequestId: approvalRequest.id,
        sequence: stage.sequence,
        role: stage.role,
        approverMemberId: null,
        status: APPROVAL_STAGE_STATUSES.SKIPPED,
        decidedAt: now,
        reason: 'Auto-skipped: no active holder for this position.',
      };
    }
    if (stage.approverMemberId === submitterMemberId) {
      return {
        approvalRequestId: approvalRequest.id,
        sequence: stage.sequence,
        role: stage.role,
        approverMemberId: stage.approverMemberId,
        status: APPROVAL_STAGE_STATUSES.APPROVED,
        decidedByUserId: requestedByUserId,
        decidedAt: now,
        reason: 'Auto-endorsed: submitter holds this approval role.',
      };
    }
    return {
      approvalRequestId: approvalRequest.id,
      sequence: stage.sequence,
      role: stage.role,
      approverMemberId: stage.approverMemberId,
      status: APPROVAL_STAGE_STATUSES.PENDING,
    };
  });

  await prisma.approvalStage.createMany({ data: stagesData });
  const stages = await prisma.approvalStage.findMany({ where: { approvalRequestId: approvalRequest.id } });

  const fullyResolved = stages.every(
    (s) => s.status === APPROVAL_STAGE_STATUSES.APPROVED || s.status === APPROVAL_STAGE_STATUSES.SKIPPED
  );

  return { approvalRequest, stages, fullyResolved };
}

module.exports = { createApprovalRequest, createSequentialApprovalRequest };
