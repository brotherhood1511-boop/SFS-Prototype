// ============================================================================
// api/approvals.js -- calls to /api/approvals/*
//
// Every one of these will 403 unless the logged-in persona currently holds
// a command position (Commander or Chief) -- see backend/src/middleware/
// requireScope.js's requireApprover. The frontend only shows the Approvals
// nav link/page to personas where scope.canApprove is true (see NavBar.jsx
// and App.jsx), but the real enforcement is server-side either way.
// ============================================================================

import request from './client';

export function listApprovals(token) {
  return request('/approvals', { token });
}

export function approveRequest(id, token) {
  return request(`/approvals/${id}/approve`, { method: 'POST', token });
}

export function rejectRequest(id, token, reason) {
  return request(`/approvals/${id}/reject`, { method: 'POST', token, body: { reason } });
}
