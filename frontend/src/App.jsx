// ============================================================================
// App.jsx
//
// The route table for the whole app. Anything nested under the
// <ProtectedRoute /> element only renders for a logged-in user -- see
// routes/ProtectedRoute.jsx for the redirect-to-login logic.
// ============================================================================

import { Navigate, Route, Routes } from 'react-router-dom';
import './App.css';
import ProtectedRoute from './routes/ProtectedRoute';
import LoginPage from './pages/LoginPage';
import DashboardPage from './pages/DashboardPage';
import MemberDetailPage from './pages/MemberDetailPage';
import ApprovalsPage from './pages/ApprovalsPage';
import TrainingPage from './pages/TrainingPage';
import RecallRosterPage from './pages/RecallRosterPage';
import NotFoundPage from './pages/NotFoundPage';

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/login" element={<LoginPage />} />

      <Route element={<ProtectedRoute />}>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/members/:id" element={<MemberDetailPage />} />
        <Route path="/approvals" element={<ApprovalsPage />} />
        <Route path="/training" element={<TrainingPage />} />
        <Route path="/recall-roster" element={<RecallRosterPage />} />
      </Route>

      <Route path="*" element={<NotFoundPage />} />
    </Routes>
  );
}

export default App;
