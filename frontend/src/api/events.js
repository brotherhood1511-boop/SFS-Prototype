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
