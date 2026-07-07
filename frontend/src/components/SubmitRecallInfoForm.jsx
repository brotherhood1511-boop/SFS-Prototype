// ============================================================================
// SubmitRecallInfoForm.jsx
//
// Unlike SubmitPtScoreForm/SubmitTrainingCompletionForm (which a Supervisor
// uses to submit on a team member's behalf), this one has no member picker --
// Recall Roster info is self-attested only (see backend/src/controllers/
// eventsController.js's submitRecallInfo, which rejects any memberId other
// than the caller's own), so `memberId` is just the logged-in member's own
// id, passed straight through as a prop. Submitting kicks off the new
// sequential Supervisor -> Flight Chief -> Chief -> Commander approval
// chain -- the success message from the API already describes what happens
// next, so this form doesn't need to know about stages at all.
// ============================================================================

import { useState } from 'react';
import * as eventsApi from '../api/events';
import { useAuth } from '../context/AuthContext';

export default function SubmitRecallInfoForm({ memberId, onSubmitted }) {
  const { token } = useAuth();
  const [primaryPhone, setPrimaryPhone] = useState('');
  const [secondaryPhone, setSecondaryPhone] = useState('');
  const [status, setStatus] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    try {
      const result = await eventsApi.submitRecallInfo(
        { memberId, primaryPhone: primaryPhone || undefined, secondaryPhone: secondaryPhone || undefined },
        token,
      );
      setStatus({ type: 'success', message: result.message });
      onSubmitted?.();
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 16, flexWrap: 'wrap' }}>
      <input
        type="tel"
        placeholder="Primary phone"
        value={primaryPhone}
        onChange={(e) => setPrimaryPhone(e.target.value)}
      />
      <input
        type="tel"
        placeholder="Secondary phone"
        value={secondaryPhone}
        onChange={(e) => setSecondaryPhone(e.target.value)}
      />
      <button type="submit" className="button">Submit Recall Info</button>
      {status && (
        <span style={{ color: status.type === 'error' ? '#d1453b' : 'inherit', fontSize: 13 }}>
          {status.message}
        </span>
      )}
    </form>
  );
}
