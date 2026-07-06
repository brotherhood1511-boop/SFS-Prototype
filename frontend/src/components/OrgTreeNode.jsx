// ============================================================================
// OrgTreeNode.jsx
//
// Renders ONE node of the expandable Squadron ▶ Flight ▶ Supervisor ▶
// Member tree (PRD Chapter 4.10), then recurses into its own children.
// Every node from the backend (see backend/src/services/orgTreeService.js)
// has the same shape -- { id, label, type, role?, children? } -- so this
// one component handles every level of the tree; it never needs to know
// whether it's currently rendering a squadron, a flight, or a person.
//
// Leaf-ish nodes (type "member" or "supervisor") are links to that
// person's detail page; the squadron/flight "group" nodes are just labels,
// since there's no member behind them to drill into.
// ============================================================================

import { useState } from 'react';
import { Link } from 'react-router-dom';

export default function OrgTreeNode({ node, depth = 0 }) {
  const [expanded, setExpanded] = useState(true);
  const hasChildren = Boolean(node.children && node.children.length > 0);
  const isPerson = node.type === 'member' || node.type === 'supervisor';

  return (
    <div className="org-tree-node" style={{ marginLeft: depth * 16 }}>
      <div className="org-tree-row">
        {hasChildren ? (
          <button
            type="button"
            className="org-tree-toggle"
            onClick={() => setExpanded((current) => !current)}
            aria-label={expanded ? 'Collapse' : 'Expand'}
          >
            {expanded ? '▾' : '▸'}
          </button>
        ) : (
          <span className="org-tree-toggle-spacer" aria-hidden="true" />
        )}

        {isPerson ? (
          <Link to={`/members/${node.id}`} className="org-tree-label">
            {node.label}
            {node.role ? ` — ${node.role}` : ''}
          </Link>
        ) : (
          <span className="org-tree-label org-tree-label-group">{node.label}</span>
        )}
      </div>

      {hasChildren && expanded && (
        <div className="org-tree-children">
          {node.children.map((child) => (
            <OrgTreeNode key={child.id} node={child} depth={depth + 1} />
          ))}
        </div>
      )}
    </div>
  );
}
