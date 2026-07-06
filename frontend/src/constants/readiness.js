// ============================================================================
// readiness.js
//
// Maps a readiness status string to the emoji Persona uses for it
// everywhere (PRD Chapter 4.13). This intentionally mirrors
// backend/src/utils/constants.js's READINESS_COLORS -- frontend and
// backend are two separate npm projects (no shared package between them
// in this prototype), so the small color map is duplicated here rather
// than imported across the boundary. If this list ever needs to change,
// update both places.
// ============================================================================

export const READINESS_COLORS = {
  Current: '🟢',
  DueSoon: '🟡',
  GracePeriod: '🟠',
  OnProfile: '🟠',
  Overdue: '🔴',
  Inactive: '⚫',
  Exempt: '⚫',
};

export function readinessEmoji(status) {
  return READINESS_COLORS[status] || '⚪';
}
