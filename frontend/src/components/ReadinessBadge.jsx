// ============================================================================
// ReadinessBadge.jsx
//
// A small "🟢 Current" style pill used anywhere a PT/Training/Orders status
// shows up. `status` is one of the strings from backend/src/utils/
// constants.js's READINESS_STATUSES (or a training-specific status like
// "Complete"/"NotStarted") -- if it's not one we have an emoji for, we just
// fall back to a plain white circle rather than showing nothing.
// ============================================================================

import { readinessEmoji } from '../constants/readiness';

export default function ReadinessBadge({ status }) {
  if (!status) {
    return <span className="readiness-badge">—</span>;
  }
  return (
    <span className="readiness-badge">
      <span aria-hidden="true">{readinessEmoji(status)}</span>
      {status}
    </span>
  );
}
