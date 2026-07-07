// ============================================================================
// TrainingHistoryTable.jsx
//
// Presentational-only, same split as ApprovalQueueTable/ReadinessCard: the
// page (MemberDetailPage) owns fetching GET /api/members/:id/training, this
// component just renders whatever it gets -- every MemberTraining row for
// the member, one per TrainingRequirement, not just the single latest one
// ReadinessCard's "Training Status" chip shows.
// ============================================================================

import ReadinessBadge from './ReadinessBadge';

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : '—';
}

export default function TrainingHistoryTable({ history }) {
  if (history.length === 0) {
    return <p>No training history yet.</p>;
  }

  return (
    <table className="approval-table">
      <thead>
        <tr>
          <th>Requirement</th>
          <th>Status</th>
          <th>Assigned</th>
          <th>Due</th>
          <th>Completed</th>
          <th>Expiration</th>
        </tr>
      </thead>
      <tbody>
        {history.map((entry) => (
          <tr key={entry.id}>
            <td>{entry.trainingRequirement.name}</td>
            <td><ReadinessBadge status={entry.status} /></td>
            <td>{formatDate(entry.assignedDate)}</td>
            <td>{formatDate(entry.dueDate)}</td>
            <td>{formatDate(entry.completedDate)}</td>
            <td>{formatDate(entry.expirationDate)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
