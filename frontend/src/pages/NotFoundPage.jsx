// ============================================================================
// NotFoundPage.jsx -- catch-all for any URL that doesn't match a real route.
// ============================================================================

import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="app-content">
      <h1 className="page-title">Page not found</h1>
      <p>
        <Link to="/dashboard">Back to dashboard</Link>
      </p>
    </div>
  );
}
