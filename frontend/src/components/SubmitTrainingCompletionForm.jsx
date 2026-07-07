// ============================================================================
// SubmitTrainingCompletionForm.jsx
//
// The Training sibling of SubmitPtScoreForm.jsx -- same shape, one extra
// field (which TrainingRequirement this completion is for). Submitting
// creates a live TRAINING_COMPLETED event through the Core Engine (see
// backend/src/core/rules/trainingCompleted.js). Whether that lands in the
// Commander/Chief's approval queue or applies immediately depends on the
// chosen requirement's `requiresApproval` flag -- the success message
// returned by the API already says which happened, so this form doesn't
// need to know that itself.
// ============================================================================

import { useState } from 'react';
import * as eventsApi from '../api/events';
import { useAuth } from '../context/AuthContext';

export default function SubmitTrainingCompletionForm({ teamMembers, requirements, onSubmitted }) {
  const { token } = useAuth();
  const [memberId, setMemberId] = useState(teamMembers[0]?.id || '');
  const [trainingRequirementId, setTrainingRequirementId] = useState(requirements[0]?.id || '');
  const [completedDate, setCompletedDate] = useState('');
  const [status, setStatus] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    try {
      const result = await eventsApi.submitTrainingCompletion(
        { memberId, trainingRequirementId, completedDate: completedDate || undefined },
        token,
      );
      setStatus({ type: 'success', message: result.message });
      onSubmitted?.();
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    }
  }

  if (teamMembers.length === 0 || requirements.length === 0) return null;

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
      <select value={memberId} onChange={(e) => setMemberId(e.target.value)}>
        {teamMembers.map((m) => (
          <option key={m.id} value={m.id}>{m.name}</option>
        ))}
      </select>
      <select value={trainingRequirementId} onChange={(e) => setTrainingRequirementId(e.target.value)}>
        {requirements.map((r) => (
          <option key={r.id} value={r.id}>{r.name}</option>
        ))}
      </select>
      <input
        type="date"
        value={completedDate}
        onChange={(e) => setCompletedDate(e.target.value)}
      />
      <button type="submit" className="button">Submit Completion</button>
      {status && (
        <span style={{ color: status.type === 'error' ? '#d1453b' : 'inherit', fontSize: 13 }}>
          {status.message}
        </span>
      )}
    </form>
  );
}
