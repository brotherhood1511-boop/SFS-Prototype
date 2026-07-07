// ============================================================================
// api/events.js -- calls to /api/events/*
// ============================================================================

import request from './client';

// Submits a PT score through the real Core Engine pipeline. This never
// updates anything immediately -- it always lands in the Commander/Chief's
// approval queue first (see backend/src/core/rules/ptRecorded.js).
export function submitPtScore({ memberId, score, testDate }, token) {
  return request('/events/pt-record', {
    method: 'POST',
    token,
    body: { memberId, score, testDate },
  });
}

// Submits a training completion through the real Core Engine pipeline.
// Unlike PT, whether this needs Commander/Chief approval first depends on
// the specific TrainingRequirement (see backend/src/core/rules/
// trainingCompleted.js) -- some requirements auto-process immediately.
export function submitTrainingCompletion({ memberId, trainingRequirementId, completedDate }, token) {
  return request('/events/training-completed', {
    method: 'POST',
    token,
    body: { memberId, trainingRequirementId, completedDate },
  });
}

// Submits your OWN recall roster contact info through the real Core Engine
// pipeline. Self-only -- the backend rejects any memberId other than the
// caller's own (see backend/src/controllers/eventsController.js's
// submitRecallInfo). Goes through a sequential Supervisor -> Flight Chief ->
// Chief -> Commander approval chain (see backend/src/core/rules/
// recallInfoUpdated.js), not the single-tier Commander-or-Chief model PT/
// Training use.
export function submitRecallInfo({ memberId, primaryPhone, secondaryPhone }, token) {
  return request('/events/recall-info', {
    method: 'POST',
    token,
    body: { memberId, primaryPhone, secondaryPhone },
  });
}
