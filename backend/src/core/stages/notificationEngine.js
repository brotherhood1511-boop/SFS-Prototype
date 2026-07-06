// ============================================================================
// core/stages/notificationEngine.js
//
// The "Notification Engine" from docs/PRD.md Chapter 7.7. Kept intentionally
// simple this milestone: a rule handler decides exactly who to notify and
// with what message (see core/rules/ptRecorded.js's `notify` array), and
// this file just writes those rows. A fuller implementation would use the
// Permission Engine to fan a notification out to a member's whole approval
// chain automatically -- that's future work, noted in the schema's
// Notification model comment.
// ============================================================================

const prisma = require('../../config/prisma');

async function notify(memberId, { title, message, module }) {
  return prisma.notification.create({
    data: {
      recipientMemberId: memberId,
      title,
      message,
      module,
      status: 'Unread',
    },
  });
}

module.exports = { notify };
