// ============================================================================
// DashboardPage.jsx
//
// Fetches GET /api/dashboard/me and renders it. What shows up besides the
// user's own ReadinessCard depends entirely on `scope.level`, which the
// SERVER already computed and filtered -- this component just branches on
// it for layout purposes (PRD Chapter 4.2's "every level gains additional
// visibility while retaining access to their own dashboard"):
//
//   Self     -> just the readiness card
//   Team     -> readiness card + a flat list of the supervisor's members
//   Flight   -> readiness card + an expandable tree rooted at their flight
//   Squadron -> readiness card + an expandable tree of the whole squadron
//
// This branching is purely cosmetic. The real security boundary is on the
// server (see backend/src/middleware/requireScope.js and
// permissionService.js) -- nothing here decides what data the user is
// ALLOWED to see, it only decides how to lay out what the server already
// sent.
// ============================================================================

import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as dashboardApi from '../api/dashboard';
import { useAuth } from '../context/AuthContext';
import NavBar from '../components/NavBar';
import ReadinessCard from '../components/ReadinessCard';
import ReadinessBadge from '../components/ReadinessBadge';
import OrgTree from '../components/OrgTree';
import SubmitPtScoreForm from '../components/SubmitPtScoreForm';
import SubmitRecallInfoForm from '../components/SubmitRecallInfoForm';

export default function DashboardPage() {
  const { token } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    dashboardApi
      .getMyDashboard(token)
      .then(setDashboard)
      .catch((err) => setError(err.message));
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  if (error) {
    return (
      <div className="app-shell">
        <NavBar canApprove={false} />
        <main className="app-content">
          <div className="status-banner error">{error}</div>
        </main>
      </div>
    );
  }

  if (!dashboard) {
    return (
      <div className="app-shell">
        <NavBar canApprove={false} />
        <main className="app-content">Loading dashboard...</main>
      </div>
    );
  }

  const { member, scope, teamMembers, orgTree } = dashboard;

  return (
    <div className="app-shell">
      <NavBar canApprove={scope.canApprove} canViewRecallRoster={scope.level === 'Squadron'} />
      <main className="app-content">
        <h1 className="page-title">My Dashboard</h1>
        <p className="page-subtitle">Visibility scope: {scope.level}</p>

        <ReadinessCard member={member} />

        <section>
          <h2>My Recall Info</h2>
          <SubmitRecallInfoForm memberId={member.id} onSubmitted={load} />
        </section>

        <section>
          <h2>My PT Score</h2>
          <SubmitPtScoreForm teamMembers={[{ id: member.id, name: 'Myself' }]} onSubmitted={load} />
        </section>

        {scope.level === 'Team' && teamMembers && (
          <section>
            <h2>My Team</h2>
            <SubmitPtScoreForm teamMembers={teamMembers} onSubmitted={load} />
            <div className="team-list">
              {teamMembers.map((teamMember) => (
                <Link key={teamMember.id} to={`/members/${teamMember.id}`} className="team-list-row">
                  <span>{teamMember.name}</span>
                  <ReadinessBadge status={teamMember.pt?.status} />
                </Link>
              ))}
            </div>
          </section>
        )}

        {(scope.level === 'Flight' || scope.level === 'Squadron') && (
          <section>
            <h2>{scope.level === 'Flight' ? 'My Flight' : 'Squadron Overview'}</h2>
            <OrgTree root={orgTree} />
          </section>
        )}
      </main>
    </div>
  );
}
