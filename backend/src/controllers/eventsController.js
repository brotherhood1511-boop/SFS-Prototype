// ============================================================================
// eventsController.js
//
// Four things live here:
//   - A demo-trigger endpoint (POST /pt-record) that lets someone submit a
//     PT score through the real Core Engine pipeline, so the approval flow
//     can be demonstrated live instead of only ever looking at the one
//     seeded example.
//   - Its Training sibling (POST /training-completed), same shape.
//   - Its Recall Roster sibling (POST /recall-info) -- different in one
//     important way: it's self-only (a member can only submit their OWN
//     recall info, never a subordinate's), so it checks req.scope.memberId
//     directly instead of the broader isMemberVisible() used by the other
//     two.
//   - A queue inspector (GET /) -- since there's no external message broker
//     to peek into, the Event table itself IS the queue, so this just
//     lists it.
// ============================================================================

const eventBus = require('../core/engine/eventBus');
const permissionService = require('../services/permissionService');
const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const { EVENT_TYPES } = require('../utils/constants');

// POST /api/events/pt-record  { memberId, score, testDate? }
async function submitPtRecord(req, res) {
  const { memberId, score, testDate } = req.body;

  if (!memberId || score === undefined || score === null) {
    throw new ApiError(400, 'memberId and score are required.');
  }

  // Anyone submitting a score can only do it for someone within their own
  // visibility scope (themselves, their team, their flight, ...) -- the
  // same check used for the member-detail drill-down.
  const visible = await permissionService.isMemberVisible(req.scope, memberId);
  if (!visible) {
    throw new ApiError(403, 'You do not have permission to submit a PT score for this member.');
  }

  const event = await eventBus.writeEvent({
    eventType: EVENT_TYPES.PT_RECORDED,
    module: 'PT',
    memberId,
    createdByUserId: req.user.id,
    payload: { score: Number(score), testDate: testDate || new Date().toISOString() },
  });

  res.status(201).json({
    message: 'PT score submitted. It requires Commander or Chief approval before it becomes official.',
    event: { id: event.id, status: event.status },
  });
}

// POST /api/events/training-completed  { memberId, trainingRequirementId, completedDate? }
async function submitTrainingCompletion(req, res) {
  const { memberId, trainingRequirementId, completedDate } = req.body;

  if (!memberId || !trainingRequirementId) {
    throw new ApiError(400, 'memberId and trainingRequirementId are required.');
  }

  // Same visibility rule as PT: you can only record a completion for someone
  // within your own scope.
  const visible = await permissionService.isMemberVisible(req.scope, memberId);
  if (!visible) {
    throw new ApiError(403, 'You do not have permission to submit a training completion for this member.');
  }

  const requirement = await prisma.trainingRequirement.findUnique({
    where: { id: trainingRequirementId },
  });
  if (!requirement) {
    throw new ApiError(404, 'That training requirement does not exist.');
  }

  // The requirement's name is embedded directly in the payload so that
  // downstream displays (e.g. the Approvals queue) can show something
  // human-readable without a second lookup.
  const event = await eventBus.writeEvent({
    eventType: EVENT_TYPES.TRAINING_COMPLETED,
    module: 'Training',
    memberId,
    createdByUserId: req.user.id,
    payload: {
      trainingRequirementId,
      trainingRequirementName: requirement.name,
      completedDate: completedDate || new Date().toISOString(),
    },
  });

  res.status(201).json({
    message: requirement.requiresApproval
      ? `Training completion submitted. It requires Commander or Chief approval before it becomes official.`
      : `Training completion submitted and recorded -- ${requirement.name} does not require approval.`,
    event: { id: event.id, status: event.status },
  });
}

// POST /api/events/recall-info  { memberId, primaryPhone?, secondaryPhone? }
async function submitRecallInfo(req, res) {
  const { memberId, primaryPhone, secondaryPhone } = req.body;

  if (!memberId) {
    throw new ApiError(400, 'memberId is required.');
  }

  // Deliberately NOT isMemberVisible() -- that's broader "can act on behalf
  // of" semantics (what lets a Supervisor submit PT/Training for a
  // subordinate). Recall Roster info is self-attested only, per the
  // Supervisor -> Flight Chief -> Chief -> Commander approval chain
  // starting from the submitting member's own chain of command -- letting
  // someone else submit on their behalf wouldn't make sense against that
  // model.
  if (memberId !== req.scope.memberId) {
    throw new ApiError(403, 'You may only submit recall roster info for yourself.');
  }
  if (primaryPhone === undefined && secondaryPhone === undefined) {
    throw new ApiError(400, 'At least one of primaryPhone or secondaryPhone is required.');
  }

  const event = await eventBus.writeEvent({
    eventType: EVENT_TYPES.RECALL_INFO_UPDATED,
    module: 'RecallRoster',
    memberId: req.scope.memberId,
    createdByUserId: req.user.id,
    payload: { primaryPhone, secondaryPhone },
  });

  res.status(201).json({
    message: 'Recall roster info submitted for approval.',
    event: { id: event.id, status: event.status },
  });
}

// GET /api/events -- a simple queue inspector, restricted to command
// positions (see routes/events.routes.js's requireApprover).
async function listEvents(req, res) {
  const events = await prisma.event.findMany({
    orderBy: { createdAt: 'desc' },
    take: 50,
    include: { member: { select: { firstName: true, lastName: true, rank: true } } },
  });
  res.json({ events });
}

module.exports = { submitPtRecord, submitTrainingCompletion, submitRecallInfo, listEvents };
