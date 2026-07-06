// ============================================================================
// OrgTree.jsx
//
// Thin wrapper that renders the root of an org tree returned by
// GET /api/dashboard/me (or /api/org/tree). Shown for Flight-scoped and
// Squadron-scoped dashboards -- Self/Team scope dashboards don't get one
// (see DashboardPage.jsx).
// ============================================================================

import OrgTreeNode from './OrgTreeNode';

export default function OrgTree({ root }) {
  if (!root) return null;

  return (
    <div className="org-tree">
      <OrgTreeNode node={root} />
    </div>
  );
}
