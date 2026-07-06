// ============================================================================
// ReadinessCard.jsx
//
// Renders the "member dashboard summary card" from PRD Chapter 3.3 (name,
// rank, duty position, flight, supervisor, overall readiness %, current
// assignment, and PT/Training/Orders/Mission status chips). Used both for
// the logged-in user's own dashboard AND for the member-detail drill-down
// page reached via the org tree -- it's the same card either way, so it
// lives as one shared component instead of being duplicated per page.
// ============================================================================

import ReadinessBadge from './ReadinessBadge';

export default function ReadinessCard({ member }) {
  return (
    <section className="readiness-card">
      <div className="readiness-card-header">
        <h2 className="readiness-card-name">{member.name}</h2>
        <span className="readiness-percent">{member.overallReadinessPercent}%</span>
      </div>

      <dl className="readiness-grid">
        <div>
          <dt>Duty Position</dt>
          <dd>{member.dutyPosition}</dd>
        </div>
        <div>
          <dt>Flight</dt>
          <dd>{member.flight || '—'}</dd>
        </div>
        <div>
          <dt>Supervisor</dt>
          <dd>{member.supervisor || '—'}</dd>
        </div>
        <div>
          <dt>Duty Status</dt>
          <dd>{member.dutyStatus}</dd>
        </div>
        <div>
          <dt>Current Assignment</dt>
          <dd>{member.currentAssignment}</dd>
        </div>
        <div>
          <dt>Profile Status</dt>
          <dd>{member.profileStatus}</dd>
        </div>
        <div>
          <dt>PT Status</dt>
          <dd><ReadinessBadge status={member.pt?.status} /></dd>
        </div>
        <div>
          <dt>Training Status</dt>
          <dd><ReadinessBadge status={member.training?.status} /></dd>
        </div>
        <div>
          <dt>Orders Status</dt>
          <dd><ReadinessBadge status={member.orders?.status} /></dd>
        </div>
        <div>
          <dt>Mission Status</dt>
          <dd>{member.mission ? `${member.mission.name} (${member.mission.status})` : '—'}</dd>
        </div>
      </dl>
    </section>
  );
}
