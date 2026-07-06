// ============================================================================
// ApprovalsPage.jsx
//
// The Commander/Chief's approval queue (PRD Chapter 9.10). Only reachable
// if the backend actually lets this persona in -- see App.jsx's
// <ProtectedRoute>, and note the /api/approvals endpoints themselves are
// gated server-side by requireApprover regardless of what this page does.
// ============================================================================

import { useCallback, useEffect, useState } from 'react';
import * as approvalsApi from '../api/approvals';
import { useAuth } from '../context/AuthContext';
import NavBar from '../components/NavBar';
import ApprovalQueueTable from '../components/ApprovalQueueTable';

export default function ApprovalsPage() {
  const { token } = useAuth();
  const [approvals, setApprovals] = useState(null);
  const [error, setError] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const load = useCallback(() => {
    approvalsApi
      .listApprovals(token)
      .then((data) => setApprovals(data.approvals))
      .catch((err) => setError(err.message));
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  async function handleDecide(id, decision) {
    setBusyId(id);
    setError(null);
    try {
      if (decision === 'approve') {
        await approvalsApi.approveRequest(id, token);
      } else {
        const reason = window.prompt('Reason for rejecting (optional):') || undefined;
        await approvalsApi.rejectRequest(id, token, reason);
      }
      load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="app-shell">
      <NavBar canApprove />
      <main className="app-content">
        <h1 className="page-title">Approval Queue</h1>
        <p className="page-subtitle">
          Nothing here becomes official until you approve it -- rejecting a request never
          touches the member&apos;s record.
        </p>

        {error && <div className="status-banner error">{error}</div>}
        {!approvals && !error && <p>Loading...</p>}
        {approvals && <ApprovalQueueTable approvals={approvals} onDecide={handleDecide} busyId={busyId} />}
      </main>
    </div>
  );
}
