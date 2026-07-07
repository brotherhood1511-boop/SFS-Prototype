// ============================================================================
// ApprovalQueueTable.jsx
//
// Renders the list returned by GET /api/approvals as a table, with
// Approve/Reject buttons per row. `onDecide(id, decision)` is called with
// decision "approve" or "reject" -- the parent page (ApprovalsPage) owns
// actually calling the API and refetching, so this component stays purely
// about display + firing the intent.
//
// Two kinds of rows now (see approval.kind, set by backend/src/controllers/
// approvalController.js): "legacy" (PT/Training, single Commander-or-Chief
// decision) and "staged" (Recall Roster's Supervisor -> Flight Chief ->
// Chief -> Commander chain). The backend's listApprovals only ever returns
// items the current viewer can actually decide right now, so Approve/Reject
// stay unconditionally rendered for every row -- no extra gating needed
// here, just extra display for staged rows (which stage the viewer is
// deciding, and the rest of the chain's progress).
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
          <th>Stage</th>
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
            <td>{formatStages(approval)}</td>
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
                  {approval.currentStageRole ? `Approve as ${approval.currentStageRole}` : 'Approve'}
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
  if (payload && payload.trainingRequirementId) {
    return `Training: ${payload.trainingRequirementName || payload.trainingRequirementId}`;
  }
  if (payload && (payload.primaryPhone !== undefined || payload.secondaryPhone !== undefined)) {
    return `Recall info: ${payload.primaryPhone || '—'} / ${payload.secondaryPhone || '—'}`;
  }
  return JSON.stringify(payload);
}

function formatStages(approval) {
  if (!approval.stages) return '—';
  return approval.stages.map((s) => `${s.role}: ${s.status}`).join(' → ');
}
