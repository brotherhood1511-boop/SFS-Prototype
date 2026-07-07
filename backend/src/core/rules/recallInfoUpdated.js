// ============================================================================
// core/rules/recallInfoUpdated.js
//
// The rule handler for a "RECALL_INFO_UPDATED" event -- structurally the
// same shape as ptRecorded.js/trainingCompleted.js, but the ONE handler that
// asks for the new sequential multi-stage approval flow instead of the
// legacy single-tier one: it returns `approvalChain` (see
// services/approvalChainService.js), which core/engine/pipeline.js checks
// for before deciding which of approvalEngine.js's two request-creation
// functions to call.
//
// Recall Roster info is self-attested (see eventsController.submitRecallInfo
// -- it rejects any memberId other than the caller's own), which is why the
// chain starts at the submitting member's own Supervisor rather than
// skipping straight to a Commander/Chief decision the way PT/Training do.
// ============================================================================

const prisma = require('../../config/prisma');
const approvalChainService = require('../../services/approvalChainService');

async function evaluate(event) {
  const { primaryPhone, secondaryPhone } = event.payload;
  const chain = await approvalChainService.resolveRecallRosterChain(event.memberId);

  return {
    requiresApproval: true,
    priority: 'Normal',
    auditAction: 'Recall roster info updated',
    timelineTitle: 'Recall Roster Updated',
    timelineDescription: 'Recall contact information updated.',
    timelineCategory: 'RecallRoster',
    approvalChain: chain,
    notify: event.memberId
      ? [{
        memberId: event.memberId,
        title: 'Recall Info Approved',
        message: 'Your recall roster contact information has been approved.',
      }]
      : [],

    // The actual write. Only ever invoked by pipeline.js, once every stage
    // in the chain has reached a terminal Approved/Skipped state.
    async apply() {
      const existing = await prisma.recallRoster.findFirst({ where: { memberId: event.memberId } });

      const data = {
        primaryPhone: primaryPhone !== undefined ? primaryPhone : existing?.primaryPhone ?? null,
        secondaryPhone: secondaryPhone !== undefined ? secondaryPhone : existing?.secondaryPhone ?? null,
        lastVerifiedDate: new Date(),
      };

      const updated = existing
        ? await prisma.recallRoster.update({ where: { id: existing.id }, data })
        : await prisma.recallRoster.create({ data: { memberId: event.memberId, ...data } });

      return {
        oldValue: existing ? `${existing.primaryPhone || 'n/a'} / ${existing.secondaryPhone || 'n/a'}` : 'None',
        newValue: `${updated.primaryPhone || 'n/a'} / ${updated.secondaryPhone || 'n/a'}`,
      };
    },
  };
}

module.exports = { evaluate };
