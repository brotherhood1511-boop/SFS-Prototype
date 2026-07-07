// ============================================================================
// MemberDetailPage.jsx
//
// The drill-down target when clicking a person in the org tree (or a team
// list row). Reuses the exact same ReadinessCard component as the user's
// own dashboard -- from a display standpoint, "someone else's readiness
// card" and "my readiness card" are the same thing.
//
// If the backend's permissionService.isMemberVisible() check fails (e.g.
// someone tampers with the URL to view a member outside their scope), the
// API returns a 403 and this page just shows that error instead of any
// member data -- there's no separate client-side permission check to keep
// in sync with the server's.
//
// Structured as a thin wrapper (MemberDetailPage) + the actual content
// (MemberDetailContent), keyed by `id`. That key is what makes navigating
// from one member's page directly to another's reset the loading/error
// state correctly: React treats a changed key as a brand new component
// instance, so MemberDetailContent always starts fresh from its initial
// `useState(null)` rather than needing to manually reset state inside an
// effect (which is both an anti-pattern and something React's lint rules
// flag as risking cascading renders).
// ============================================================================

import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import * as membersApi from '../api/members';
import { useAuth } from '../context/AuthContext';
import NavBar from '../components/NavBar';
import ReadinessCard from '../components/ReadinessCard';
import TrainingHistoryTable from '../components/TrainingHistoryTable';

function MemberDetailContent({ id }) {
  const { token } = useAuth();
  const navigate = useNavigate();

  const [member, setMember] = useState(null);
  const [error, setError] = useState(null);

  // Training history is fetched independently of the member summary above --
  // its own state, its own error -- so one endpoint failing doesn't block
  // the other from rendering.
  const [trainingHistory, setTrainingHistory] = useState(null);
  const [trainingError, setTrainingError] = useState(null);

  useEffect(() => {
    membersApi
      .getMember(id, token)
      .then((data) => setMember(data.member))
      .catch((err) => setError(err.message));
  }, [id, token]);

  useEffect(() => {
    membersApi
      .getMemberTrainingHistory(id, token)
      .then((data) => setTrainingHistory(data.history))
      .catch((err) => setTrainingError(err.message));
  }, [id, token]);

  return (
    <div className="app-shell">
      <NavBar canApprove={false} />
      <main className="app-content">
        <button type="button" className="back-link" onClick={() => navigate(-1)}>
          ← Back
        </button>

        {error && <div className="status-banner error">{error}</div>}
        {!error && !member && <p>Loading member...</p>}
        {member && <ReadinessCard member={member} />}

        <section>
          <h2>Training History</h2>
          {trainingError && <div className="status-banner error">{trainingError}</div>}
          {!trainingError && !trainingHistory && <p>Loading training history...</p>}
          {trainingHistory && <TrainingHistoryTable history={trainingHistory} />}
        </section>
      </main>
    </div>
  );
}

export default function MemberDetailPage() {
  const { id } = useParams();
  return <MemberDetailContent key={id} id={id} />;
}
