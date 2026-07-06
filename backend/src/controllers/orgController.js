// ============================================================================
// orgController.js
//
// A standalone way to fetch just the org tree (without the rest of the
// dashboard payload) -- same underlying data as dashboard.orgTree, exposed
// separately in case a future screen wants to refresh just the tree.
// Returns null if the caller's scope doesn't include a tree at all
// (Self/Team scope has nothing to expand).
// ============================================================================

const orgTreeService = require('../services/orgTreeService');

async function getOrgTree(req, res) {
  const { scope } = req;

  if (scope.level === 'Flight') {
    return res.json({ tree: await orgTreeService.buildFlightTree(scope.flightId) });
  }
  if (scope.level === 'Squadron') {
    return res.json({ tree: await orgTreeService.buildSquadronTree(scope.squadronId) });
  }
  res.json({ tree: null });
}

module.exports = { getOrgTree };
