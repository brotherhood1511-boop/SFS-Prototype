// ============================================================================
// api/dashboard.js -- calls to /api/dashboard/*
// ============================================================================

import request from './client';

// Always returns the *caller's own* scoped dashboard -- see
// backend/src/controllers/dashboardController.js for why there's no id
// parameter here.
export function getMyDashboard(token) {
  return request('/dashboard/me', { token });
}
