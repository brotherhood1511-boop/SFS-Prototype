// ============================================================================
// PersonaCard.jsx
//
// One clickable card on the login screen representing a single seeded demo
// user. Clicking it logs in as that person immediately -- no password
// field anywhere, by design (see docs/vision.md's "fictional data only"
// scope note).
// ============================================================================

export default function PersonaCard({ persona, onSelect, disabled }) {
  return (
    <button
      type="button"
      className="persona-card"
      onClick={() => onSelect(persona.userId)}
      disabled={disabled}
    >
      <div className="persona-card-name">{persona.name}</div>
      <div className="persona-card-meta">
        {persona.position}
        {persona.flight ? ` — ${persona.flight} Flight` : ''}
      </div>
    </button>
  );
}
