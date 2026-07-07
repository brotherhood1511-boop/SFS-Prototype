// ============================================================================
// core/rules/trainingCompleted.js
//
// The rule handler for a "TRAINING_COMPLETED" event -- the second event type
// wired all the way through the Core Engine, built as a direct structural
// mirror of core/rules/ptRecorded.js (see that file's header comment for the
// two questions every rule handler answers).
//
// One difference from PT is worth calling out: PT's `requiresApproval` is
// hardcoded `true` because there's only one PT policy. Training already
// models per-requirement approval policy in the schema
// (TrainingRequirement.requiresApproval), so this handler reads it dynamically
// instead of ignoring a field that exists for exactly this purpose -- some
// certifications (e.g. Self-Aid & Buddy Care) may be low-stakes enough to
// auto-process, while others still need Commander/Chief sign-off.
//
// The other difference: PTRecord always gets a new row per test. MemberTraining
// is "one row per (member, requirement), updated over time" (see the model's
// own comment in schema.prisma) -- so apply() updates the existing row instead
// of always inserting a new one.
//
// Like ptRecorded.js, `apply()` is only ever invoked by
// core/engine/pipeline.js, and only once approval has actually happened (or
// immediately, for requirements that don't require approval at all).
// ============================================================================

const prisma = require('../../config/prisma');
const { TRAINING_STATUSES } = require('../../utils/constants');

function addDays(date, days) {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

async function evaluate(event) {
  const { trainingRequirementId, completedDate } = event.payload;

  const requirement = await prisma.trainingRequirement.findUnique({
    where: { id: trainingRequirementId },
  });

  if (!requirement) {
    throw new Error(`TrainingRequirement "${trainingRequirementId}" does not exist.`);
  }

  return {
    requiresApproval: requirement.requiresApproval,
    priority: 'Normal',
    auditAction: 'Training completion recorded',
    timelineTitle: 'Training Completed',
    timelineDescription: `${requirement.name} completed.`,
    timelineCategory: 'Training',
    // Whoever completed the training gets notified once it's actually
    // official (approved, or applied immediately if no approval is needed --
    // see notificationEngine.js, only used by applyAndFinalize).
    notify: event.memberId
      ? [{
        memberId: event.memberId,
        title: 'Training Completion Recorded',
        message: `${requirement.name} has been recorded as complete.`,
      }]
      : [],

    // The actual write. Only ever invoked by pipeline.js, after this event's
    // approval (if any was required) has a status of "Approved".
    async apply() {
      const completed = new Date(completedDate);
      const expiration = requirement.recurrenceDays
        ? addDays(completed, requirement.recurrenceDays)
        : null;

      const existing = await prisma.memberTraining.findFirst({
        where: { memberId: event.memberId, trainingRequirementId },
      });

      const data = {
        status: TRAINING_STATUSES.COMPLETE,
        completedDate: completed,
        dueDate: expiration,
        expirationDate: expiration,
      };

      const updated = existing
        ? await prisma.memberTraining.update({ where: { id: existing.id }, data })
        : await prisma.memberTraining.create({
          data: {
            memberId: event.memberId,
            trainingRequirementId,
            assignedDate: completed,
            ...data,
          },
        });

      return {
        oldValue: existing ? existing.status : 'None',
        newValue: updated.status,
      };
    },
  };
}

module.exports = { evaluate };
