// ============================================================================
// dashboardService.js
//
// Assembles the single payload GET /api/dashboard/me returns. What's
// included beyond the caller's own summary depends entirely on their scope
// level -- this mirrors PRD Chapter 4.2's dashboard hierarchy ("every level
// gains additional visibility while retaining access to their own
// dashboard"):
//
//   Self / Team  -> just the caller's own card (+ a flat team list, for Team)
//   Flight       -> caller's own card + an expandable tree rooted at their flight
//   Squadron     -> caller's own card + an expandable tree of the whole squadron
// ============================================================================

const memberService = require('./memberService');
const orgTreeService = require('./orgTreeService');

async function getDashboard(scope) {
  const own = await memberService.getMemberSummary(scope.memberId);

  const dashboard = {
    member: own,
    scope: {
      level: scope.level,
      flightId: scope.flightId,
      canApprove: scope.canApprove,
    },
  };

  if (scope.level === 'Team') {
    dashboard.teamMembers = await memberService.getMemberSummaries(scope.supervisedMemberIds);
  } else if (scope.level === 'Flight') {
    dashboard.orgTree = await orgTreeService.buildFlightTree(scope.flightId);
  } else if (scope.level === 'Squadron') {
    dashboard.orgTree = await orgTreeService.buildSquadronTree(scope.squadronId);
  }

  return dashboard;
}

module.exports = { getDashboard };
