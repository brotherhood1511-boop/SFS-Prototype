// ============================================================================
// core/rules/ptRecorded.js
//
// The rule handler for a "PT_RECORDED" event -- the one event type this
// milestone wires all the way through the Core Engine, to prove the
// architecture works (see docs/PRD.md Chapter 5.10's approval workflow and
// Chapter 9.6, which lists PT score submissions as one of the change types
// that always requires Commander/Chief approval).
//
// A rule handler's job is to look at the event and answer two questions:
//   1. Does this need approval before it's official? (almost always yes,
//      for PT -- see requiresApproval below)
//   2. IF it's approved (now or later), what actual database write should
//      happen, and what should the audit/timeline/notification entries say?
//
// Note that `apply()` is NOT called here -- it's handed back as a function
// for core/engine/pipeline.js to call only once approval has actually
// happened (see pipeline.js's resolveApproval). That's what keeps "nothing
// official changes until approved" (PRD Chapter 9.2) true: this function
// only ever *describes* the change, it never performs it.
// ============================================================================

const prisma = require('../../config/prisma');
const { READINESS_STATUSES } = require('../../utils/constants');

function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

async function evaluate(event) {
  const { score, testDate } = event.payload;

  return {
    requiresApproval: true,
    priority: 'Normal',
    auditAction: 'PT score recorded',
    timelineTitle: 'PT Completed',
    timelineDescription: `PT test recorded with a score of ${score}.`,
    timelineCategory: 'PT',
    // Whoever the score belongs to gets notified once it's actually
    // approved (see notificationEngine.js -- this list is only used by
    // applyAndFinalize, which only runs post-approval).
    notify: event.memberId
      ? [{ memberId: event.memberId, title: 'PT Score Approved', message: `Your PT score of ${score} has been approved.` }]
      : [],

    // The actual write. Only ever invoked by pipeline.js, and only after
    // an ApprovalRequest for this event has a status of "Approved".
    async apply() {
      const previous = await prisma.pTRecord.findFirst({
        where: { memberId: event.memberId },
        orderBy: { testDate: 'desc' },
      });

      const created = await prisma.pTRecord.create({
        data: {
          memberId: event.memberId,
          testDate: new Date(testDate),
          score,
          status: READINESS_STATUSES.CURRENT,
          dueDate: addDays(new Date(testDate), 180),
          expirationDate: addDays(new Date(testDate), 180),
        },
      });

      return {
        oldValue: previous ? `${previous.status} (score ${previous.score ?? 'n/a'})` : 'None',
        newValue: `${created.status} (score ${created.score})`,
      };
    },
  };
}

module.exports = { evaluate };
