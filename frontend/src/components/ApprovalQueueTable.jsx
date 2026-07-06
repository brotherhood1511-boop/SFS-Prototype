// ============================================================================
// ApprovalQueueTable.jsx
//
// Renders the list returned by GET /api/approvals as a table, with
// Approve/Reject buttons per row. `onDecide(id, decision)` is called with
// decision "approve" or "reject" -- the parent page (ApprovalsPage) owns
// actually calling the API and refetching, so this component stays purely
// about display + firing the intent.
// ============================================================================

export default function ApprovalQueueTable({ approvals, onDecide, busyId }) {
  if (approvals.length === 0) {
    return <p>Nothing is waiting for approval right now.</p>;
  }

  return (
    <table className="approval-table">
      <thead>
        <tr>
          <th>Member</th>
          <th>Event</th>
          <th>Details</th>
          <th>Priority</th>
          <th>Submitted</th>
          <th />
        </tr>
      </thead>
      <tbody>
        {approvals.map((approval) => (
          <tr key={approval.id}>
            <td>{approval.member ? approval.member.name : '—'}</td>
            <td>{approval.eventType}</td>
            <td>{formatPayload(approval.payload)}</td>
            <td>{approval.priority}</td>
            <td>{new Date(approval.createdAt).toLocaleString()}</td>
            <td>
              <div className="approval-actions">
                <button
                  type="button"
                  className="button button-approve"
                  disabled={busyId === approval.id}
                  onClick={() => onDecide(approval.id, 'approve')}
                >
                  Approve
                </button>
                <button
                  type="button"
                  className="button button-reject"
                  disabled={busyId === approval.id}
                  onClick={() => onDecide(approval.id, 'reject')}
                >
                  Reject
                </button>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function formatPayload(payload) {
  if (payload && typeof payload.score === 'number') {
    return `PT score: ${payload.score}`;
  }
  return JSON.stringify(payload);
}
