// ============================================================================
// core/stages/approvalEngine.js
//
// The "Approval Engine" from docs/PRD.md Chapter 7.4. Creating the request
// is all this file does -- actually resolving one (approve/reject) is
// orchestrated by core/engine/pipeline.js's resolveApproval(), since
// approving something means re-running the rest of the pipeline
// (audit/timeline/readiness/notification), not just flipping a status.
// ============================================================================

const prisma = require('../../config/prisma');
const { APPROVAL_STATUSES } = require('../../utils/constants');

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

module.exports = { createApprovalRequest };
