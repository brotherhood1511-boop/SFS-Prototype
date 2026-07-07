// ============================================================================
// core/stages/rulesEngine.js
//
// The "Rules Engine" from docs/PRD.md Chapter 7.3. Its whole job is
// dispatch: look at an Event's `eventType` and hand off to whichever
// rule module knows what that event type means. Adding a new event type
// later (TRAINING_COMPLETED, ORDERS_UPLOADED, ...) means writing a new file
// under core/rules/ and adding one line here -- nothing else in the Core
// Engine needs to change.
// ============================================================================

const ptRecorded = require('../rules/ptRecorded');
const trainingCompleted = require('../rules/trainingCompleted');
const recallInfoUpdated = require('../rules/recallInfoUpdated');
const { EVENT_TYPES } = require('../../utils/constants');

// PT_RECORDED, TRAINING_COMPLETED, and RECALL_INFO_UPDATED have real
// handlers -- see docs/PRD.md Chapter 7.2 for the full list of event types
// Persona will eventually need handlers for.
const handlers = {
  [EVENT_TYPES.PT_RECORDED]: ptRecorded,
  [EVENT_TYPES.TRAINING_COMPLETED]: trainingCompleted,
  [EVENT_TYPES.RECALL_INFO_UPDATED]: recallInfoUpdated,
};

async function evaluate(event) {
  const handler = handlers[event.eventType];
  if (!handler) {
    throw new Error(`No rule handler registered for event type "${event.eventType}".`);
  }
  return handler.evaluate(event);
}

module.exports = { evaluate };
