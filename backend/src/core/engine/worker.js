// ============================================================================
// core/engine/worker.js
//
// This is Persona's substitute for a real message queue (no Redis/BullMQ --
// see the file header note in prisma/schema.prisma's Event model). There
// are two ways an event gets processed:
//
//   1. Immediately: eventBus.writeEvent() schedules a `setImmediate` call
//      into processEvent() right after inserting the row, so events are
//      handled right after the request that created them, without making
//      that request wait for the whole pipeline to finish.
//   2. The sweep: startPollingLoop() runs every few seconds and re-queues
//      anything still sitting in "pending" longer than expected -- this is
//      what recovers an event whose immediate dispatch never ran (e.g. the
//      server restarted between the insert and the setImmediate firing).
//
// Both paths call the same processEvent(), which is guarded so it's safe
// to call twice for the same event (only the first call that finds the
// event still "pending" actually does anything).
// ============================================================================

const prisma = require('../../config/prisma');
const pipeline = require('./pipeline');
const { EVENT_STATUSES } = require('../../utils/constants');

const MAX_ATTEMPTS = 3;
const SWEEP_INTERVAL_MS = 5000;
const STUCK_THRESHOLD_MS = 10000;

async function processEvent(eventId) {
  const event = await prisma.event.findUnique({ where: { id: eventId } });
  if (!event) return;

  // Idempotency guard: if both the immediate dispatch and a later sweep
  // pick up the same event, only whichever gets here first should run it.
  if (event.status !== EVENT_STATUSES.PENDING) return;

  await prisma.event.update({
    where: { id: event.id },
    data: { status: EVENT_STATUSES.PROCESSING, attempts: { increment: 1 } },
  });

  try {
    await pipeline.run(event);
  } catch (err) {
    const current = await prisma.event.findUnique({ where: { id: event.id } });
    const stillRetryable = current.attempts < MAX_ATTEMPTS;
    await prisma.event.update({
      where: { id: event.id },
      data: {
        // Retryable failures go back to "pending" so the next sweep picks
        // them up again; once attempts are exhausted the event stays
        // "failed" for good -- that status *is* the dead-letter marker,
        // there's no separate table for it at this scale.
        status: stillRetryable ? EVENT_STATUSES.PENDING : EVENT_STATUSES.FAILED,
        lastError: err.message,
      },
    });
  }
}

async function sweepStuckEvents() {
  const threshold = new Date(Date.now() - STUCK_THRESHOLD_MS);
  const stuckEvents = await prisma.event.findMany({
    where: { status: EVENT_STATUSES.PENDING, createdAt: { lt: threshold } },
  });

  for (const event of stuckEvents) {
    processEvent(event.id).catch((err) => {
      console.error(`Core Engine: sweep failed to process event ${event.id}:`, err);
    });
  }
}

let pollingHandle = null;

function startPollingLoop() {
  if (pollingHandle) return; // already running -- don't start a second timer
  pollingHandle = setInterval(() => {
    sweepStuckEvents().catch((err) => {
      console.error('Core Engine: sweep failed:', err);
    });
  }, SWEEP_INTERVAL_MS);
  console.log('Core Engine worker: polling loop started.');
}

module.exports = { processEvent, startPollingLoop };
