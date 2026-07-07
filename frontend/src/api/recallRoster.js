// ============================================================================
// api/recallRoster.js -- calls to /api/recall-roster/*
// ============================================================================

import request from './client';

// Squadron-wide data -- the backend gates this to Squadron-scoped positions
// (Commander, Deputy Commander, Chief, First Sergeant, CSS) and 403s
// everyone else, so there's no id/scope parameter here to get wrong.
export function listRecallRoster(token) {
  return request('/recall-roster', { token });
}
