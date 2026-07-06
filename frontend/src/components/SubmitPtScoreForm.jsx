// ============================================================================
// SubmitPtScoreForm.jsx
//
// A small demo control for Supervisors: pick one of your team members and
// submit a PT score for them. This is what actually creates a live
// PT_RECORDED event through the Core Engine (see backend/src/core/rules/
// ptRecorded.js) -- it always lands in the Commander/Chief's approval
// queue, never updates the member's record directly, which is the whole
// point of demoing it (PRD Chapter 9.2's "nothing official changes until
// approved").
// ============================================================================

import { useState } from 'react';
import * as eventsApi from '../api/events';
import { useAuth } from '../context/AuthContext';

export default function SubmitPtScoreForm({ teamMembers, onSubmitted }) {
  const { token } = useAuth();
  const [memberId, setMemberId] = useState(teamMembers[0]?.id || '');
  const [score, setScore] = useState('');
  const [status, setStatus] = useState(null);

  async function handleSubmit(e) {
    e.preventDefault();
    setStatus(null);
    try {
      const result = await eventsApi.submitPtScore({ memberId, score: Number(score) }, token);
      setStatus({ type: 'success', message: result.message });
      setScore('');
      onSubmitted?.();
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    }
  }

  if (teamMembers.length === 0) return null;

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 16 }}>
      <select value={memberId} onChange={(e) => setMemberId(e.target.value)}>
        {teamMembers.map((m) => (
          <option key={m.id} value={m.id}>{m.name}</option>
        ))}
      </select>
      <input
        type="number"
        step="0.1"
        placeholder="PT score"
        value={score}
        onChange={(e) => setScore(e.target.value)}
        required
        style={{ width: 90 }}
      />
      <button type="submit" className="button">Submit PT Score</button>
      {status && (
        <span style={{ color: status.type === 'error' ? '#d1453b' : 'inherit', fontSize: 13 }}>
          {status.message}
        </span>
      )}
    </form>
  );
}
