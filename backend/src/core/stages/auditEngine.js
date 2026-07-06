// ============================================================================
// core/stages/auditEngine.js
//
// The "Audit Engine" from docs/PRD.md Chapter 7.5. Always called right
// after a change is actually applied (never before, and never for changes
// that get rejected) -- see core/engine/pipeline.js. Audit logs are never
// updated or deleted once written.
// ============================================================================

const prisma = require('../../config/prisma');

async function record(event, { userId, action, affectedMemberId, oldValue, newValue, reason }) {
  return prisma.auditLog.create({
    data: {
      eventId: event.id,
      userId,
      action,
      affectedMemberId,
      oldValue,
      newValue,
      reason,
    },
  });
}

module.exports = { record };
