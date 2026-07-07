// ============================================================================
// api/members.js -- calls to /api/members/*
// ============================================================================

import request from './client';

// Powers the org tree drill-down. The backend checks whether this member is
// actually within the caller's scope (see permissionService.isMemberVisible)
// and returns 403 if not -- this file doesn't need to duplicate that check,
// it just surfaces whatever the server decides.
export function getMember(id, token) {
  return request(`/members/${id}`, { token });
}

// A member's full MemberTraining history (every requirement, not just the
// single latest one embedded in getMember's summary shape).
export function getMemberTrainingHistory(id, token) {
  return request(`/members/${id}/training`, { token });
}
