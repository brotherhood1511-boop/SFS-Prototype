// ============================================================================
// NavBar.jsx
//
// Sits at the top of every protected page. Shows who's currently logged in
// and, since this demo has no real logout/password flow, a "Switch Persona"
// button that just clears the session and sends you back to the picker --
// the fastest way to show someone what a *different* role's dashboard
// looks like.
//
// The "Approvals" link only renders if the current persona can approve
// requests (Commander/Chief) -- everyone else simply doesn't see it, since
// they'd get a 403 from the backend anyway (see middleware/requireScope.js's
// requireApprover).
// ============================================================================

import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function NavBar({ canApprove }) {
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
        {canApprove && <Link to="/approvals">Approvals</Link>}
        {member && <span className="navbar-user">{member.name}</span>}
        <button type="button" className="button" onClick={handleSwitchPersona}>
          Switch Persona
        </button>
      </nav>
    </header>
  );
}
