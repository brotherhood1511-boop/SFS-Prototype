// ============================================================================
// core/stages/timelineEngine.js
//
// The "Timeline Engine" from docs/PRD.md Chapter 7.6 -- builds a member's
// permanent career history. Only called for events that have an actual
// member attached and that were actually applied (not rejected).
// ============================================================================

const prisma = require('../../config/prisma');

async function append(event, { title, description, category }) {
  if (!event.memberId) {
    // Some future event types might not target one specific member (e.g. a
    // squadron-wide announcement) -- nothing to append a timeline entry to
    // in that case.
    return null;
  }

  return prisma.timelineEntry.create({
    data: {
      memberId: event.memberId,
      eventId: event.id,
      title,
      description,
      category,
    },
  });
}

module.exports = { append };
