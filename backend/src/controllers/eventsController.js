// ============================================================================
// eventsController.js
//
// Two things live here:
//   - A demo-trigger endpoint (POST /pt-record) that lets someone submit a
//     PT score through the real Core Engine pipeline, so the approval flow
//     can be demonstrated live instead of only ever looking at the one
//     seeded example.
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

module.exports = { submitPtRecord, listEvents };
