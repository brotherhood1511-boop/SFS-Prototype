// ============================================================================
// core/engine/eventBus.js
//
// The single entry point every module should use to tell the Core Engine
// "something happened" (docs/PRD.md Chapter 7.2). Nothing calls
// prisma.event.create() directly anywhere else in the codebase -- going
// through here guarantees processing actually gets kicked off afterward.
// ============================================================================

const prisma = require('../../config/prisma');
const worker = require('./worker');
const { EVENT_STATUSES } = require('../../utils/constants');

async function writeEvent({ eventType, module, memberId, createdByUserId, payload }) {
  const event = await prisma.event.create({
    data: {
      eventType,
      module,
      memberId,
      createdByUserId,
      payload,
      status: EVENT_STATUSES.PENDING,
    },
  });

  // Kick off processing right after this function returns, WITHOUT making
  // the caller (usually an HTTP request handler) wait for the whole
  // pipeline to finish. If this never fires for some reason (e.g. the
  // process restarts before it runs), worker.js's polling sweep will pick
  // the event back up within a few seconds.
  setImmediate(() => {
    worker.processEvent(event.id).catch((err) => {
      console.error(`Core Engine: failed to process event ${event.id}:`, err);
    });
  });

  return event;
}

module.exports = { writeEvent };
