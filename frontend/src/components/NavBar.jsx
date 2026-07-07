// ============================================================================
// NavBar.jsx
//
// Sits at the top of every protected page. Shows who's currently logged in
// and, since this demo has no real logout/password flow, a "Switch Persona"
// button that just clears the session and sends you back to the picker --
// the fastest way to show someone what a *different* role's dashboard
// looks like.
//
// "Training" and "Approvals" are unconditional. Approvals used to be gated
// to canApprove (Commander/Chief only), but Recall Roster's Supervisor ->
// Flight Chief -> Chief -> Commander approval chain means Supervisors and
// Flight Chiefs can now have their own pending stage to decide too -- so
// the link is reachable by anyone, and the queue itself (see
// ApprovalsPage.jsx) just shows "nothing waiting" for personas with nothing
// to decide, same as it already did for Commander/Chief with an empty
// legacy queue.
// "Recall Roster" (the read-only squadron-wide pull, not the self-submit
// form) still follows the old pattern: only rendered for Squadron-scoped
// positions (Commander, Deputy Commander, Chief, First Sergeant, CSS),
// since anyone else would get a 403 from requireScope('Squadron') anyway.
// ============================================================================

import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar({ canViewRecallRoster }) {
  const { member, logout } = useAuth();
  const navigate = useNavigate();

  function handleSwitchPersona() {
    logout();
    navigate('/login');
  }

  return (
    <header className="navbar">
      <Link to="/dashboard" className="navbar-brand">Persona</Link>
      <nav className="navbar-links">
        <Link to="/dashboard">Dashboard</Link>
        <Link to="/training">Training</Link>
        <Link to="/approvals">Approvals</Link>
        {canViewRecallRoster && <Link to="/recall-roster">Recall Roster</Link>}
        {member && <span className="navbar-user">{member.name}</span>}
        <button type="button" className="button" onClick={handleSwitchPersona}>
          Switch Persona
        </button>
      </nav>
    </header>
  );
}
