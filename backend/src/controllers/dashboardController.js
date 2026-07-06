// ============================================================================
// dashboardController.js
// ============================================================================

const dashboardService = require('../services/dashboardService');

// GET /api/dashboard/me
// Notice this never reads anything from req.params or req.query to decide
// *whose* dashboard to build -- it's always the caller's own, driven
// entirely by req.scope (set by attachScope.js from their verified token).
// That's what makes it impossible to view someone else's dashboard just by
// tampering with a request.
async function getMyDashboard(req, res) {
  const dashboard = await dashboardService.getDashboard(req.scope);
  res.json(dashboard);
}

module.exports = { getMyDashboard };
