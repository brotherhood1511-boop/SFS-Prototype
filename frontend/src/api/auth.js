// ============================================================================
// api/auth.js -- calls to /api/auth/*
// ============================================================================

import request from './client';

// Feeds the login screen's persona-picker cards.
export function getPersonas() {
  return request('/auth/personas');
}

// One-click login -- no password, just the userId from whichever
// persona card was clicked.
export function login(userId) {
  return request('/auth/login', { method: 'POST', body: { userId } });
}
