// ============================================================================
// LoginPage.jsx
//
// The very first screen anyone sees: a grid of demo personas, one per
// seeded user, covering every role in the squadron hierarchy. Clicking a
// card logs in as that person instantly (see AuthContext.login) and heads
// straight to their dashboard -- there's deliberately no password field to
// slow down a live walkthrough of the app.
// ============================================================================

import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import * as authApi from '../api/auth';
import PersonaCard from '../components/PersonaCard';
import { useAuth } from '../context/AuthContext';

export default function LoginPage() {
  const { login, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [personas, setPersonas] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const [loggingInAs, setLoggingInAs] = useState(null);

  useEffect(() => {
    authApi
      .getPersonas()
      .then((data) => setPersonas(data.personas))
      .catch((err) => setLoadError(err.message));
  }, []);

  // Redirect once `isAuthenticated` actually flips, instead of navigating
  // immediately after `login()` resolves. Firing navigate() right after the
  // await was a race: if ProtectedRoute's render committed before
  // AuthContext's state did, it saw isAuthenticated still false and bounced
  // straight back to /login with nothing to send the user forward again.
  // Keying the redirect off the committed state instead means it can never
  // fire early.
  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  async function handleSelect(userId) {
    setLoggingInAs(userId);
    try {
      await login(userId);
      // Navigation happens in the effect above once isAuthenticated commits.
    } catch (err) {
      setLoadError(err.message);
      setLoggingInAs(null);
    }
  }

  return (
    <div className="login-page">
      <h1 className="page-title">Persona</h1>
      <p className="login-subtitle">
        Pick a demo login to see that role&apos;s dashboard. This is a prototype with
        fictional data only -- no password required.
      </p>

      {loadError && <div className="status-banner error">{loadError}</div>}

      <div className="persona-grid">
        {personas.map((persona) => (
          <PersonaCard
            key={persona.userId}
            persona={persona}
            onSelect={handleSelect}
            disabled={Boolean(loggingInAs)}
          />
        ))}
      </div>
    </div>
  );
}
