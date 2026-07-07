// ============================================================================
// TrainingPage.jsx
//
// The Training equivalent of DashboardPage.jsx -- same scope-driven layout
// (Self/Team/Flight/Squadron), reusing the same GET /api/dashboard/me
// response (it already carries scope/teamMembers/orgTree, so there's no need
// for a separate Training-specific dashboard endpoint). What's different
// from the main dashboard is the Team-scope section: instead of a PT score
// form, it shows the training-submission form plus each team member's
// Training status (rather than PT status) badge.
// ============================================================================

import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import * as dashboardApi from '../api/dashboard';
import * as trainingApi from '../api/training';
import { useAuth } from '../context/AuthContext';
import NavBar from '../components/NavBar';
import ReadinessBadge from '../components/ReadinessBadge';
import OrgTree from '../components/OrgTree';
import SubmitTrainingCompletionForm from '../components/SubmitTrainingCompletionForm';

export default function TrainingPage() {
  const { token } = useAuth();
  const [dashboard, setDashboard] = useState(null);
  const [requirements, setRequirements] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(() => {
    Promise.all([dashboardApi.getMyDashboard(token), trainingApi.listTrainingRequirements(token)])
      .then(([dashboardData, requirementsData]) => {
        setDashboard(dashboardData);
        setRequirements(requirementsData.requirements);
      })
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

  if (!dashboard || !requirements) {
    return (
      <div className="app-shell">
        <NavBar canApprove={false} />
        <main className="app-content">Loading training...</main>
      </div>
    );
  }

  const { member, scope, teamMembers, orgTree } = dashboard;

  return (
    <div className="app-shell">
      <NavBar canApprove={scope.canApprove} canViewRecallRoster={scope.level === 'Squadron'} />
      <main className="app-content">
        <h1 className="page-title">Training</h1>
        <p className="page-subtitle">Visibility scope: {scope.level}</p>

        <section>
          <h2>My Training</h2>
          <ReadinessBadge status={member.training?.status} />
        </section>

        {scope.level === 'Team' && teamMembers && (
          <section>
            <h2>My Team</h2>
            <SubmitTrainingCompletionForm teamMembers={teamMembers} requirements={requirements} onSubmitted={load} />
            <div className="team-list">
              {teamMembers.map((teamMember) => (
                <Link key={teamMember.id} to={`/members/${teamMember.id}`} className="team-list-row">
                  <span>{teamMember.name}</span>
                  <ReadinessBadge status={teamMember.training?.status} />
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
