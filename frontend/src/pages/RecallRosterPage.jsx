// ============================================================================
// RecallRosterPage.jsx
//
// The squadron-wide emergency recall contact list. Only Commander, Deputy
// Commander, Chief, First Sergeant, and CSS can actually pull this data --
// enforced server-side by requireScope('Squadron') (see backend/src/routes/
// recallRoster.routes.js). This page doesn't try to duplicate that check;
// anyone else who navigates here just sees the 403 the API returns, same
// pattern as MemberDetailPage's isMemberVisible errors.
// ============================================================================

import { useCallback, useEffect, useState } from 'react';
import * as recallRosterApi from '../api/recallRoster';
import { useAuth } from '../context/AuthContext';
import NavBar from '../components/NavBar';

function formatDate(value) {
  return value ? new Date(value).toLocaleDateString() : '—';
}

export default function RecallRosterPage() {
  const { token } = useAuth();
  const [roster, setRoster] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    recallRosterApi
      .listRecallRoster(token)
      .then((data) => setRoster(data.roster))
      .catch((err) => setError(err.message));
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  return (
    <div className="app-shell">
      <NavBar canApprove={false} />
      <main className="app-content">
        <h1 className="page-title">Recall Roster</h1>
        <p className="page-subtitle">Squadron-wide emergency contact list.</p>

        {error && <div className="status-banner error">{error}</div>}
        {!roster && !error && <p>Loading...</p>}
        {roster && roster.length === 0 && <p>No recall roster entries yet.</p>}
        {roster && roster.length > 0 && (
          <table className="approval-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Primary Phone</th>
                <th>Secondary Phone</th>
                <th>Last Verified</th>
              </tr>
            </thead>
            <tbody>
              {roster.map((entry) => (
                <tr key={entry.memberId}>
                  <td>{entry.name}</td>
                  <td>{entry.primaryPhone || '—'}</td>
                  <td>{entry.secondaryPhone || '—'}</td>
                  <td>{formatDate(entry.lastVerifiedDate)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </main>
    </div>
  );
}
