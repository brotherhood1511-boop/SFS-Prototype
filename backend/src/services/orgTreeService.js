// ============================================================================
// orgTreeService.js
//
// Builds the expandable "Squadron ▶ Flight ▶ Supervisor ▶ Member" tree
// described in PRD Chapter 4.10. Only leadership-scoped dashboards need
// this (Flight scope gets a tree rooted at their flight; Squadron scope
// gets a tree rooted at the whole squadron) -- Self/Team scope dashboards
// just show a flat list instead (see dashboardService.js).
//
// Every node has the same shape: { id, label, type, role?, children? } so
// the frontend's OrgTreeNode component can render any level recursively
// without needing to know which level it's looking at.
// ============================================================================

const prisma = require('../config/prisma');
const { displayName } = require('./memberService');

// Builds the Supervisor -> Member layer for a single flight. Assumes every
// member handed in belongs to this one flight (the caller already filtered
// for that). Deliberately runs over EVERY flight member, including whoever
// holds the Flight Chief position -- someone can be both a Flight Chief
// (e.g. Acting) and a Supervisor with their own subordinates at the same
// time (the seed data sets this up on purpose with Melissa Ortiz), and if
// we excluded chiefs from this pass their subordinates would wrongly show
// up as loose flight-level nodes instead of nested under them. Attaching
// the "Flight Chief" / "Acting Flight Chief" role label to whichever node
// a chief ends up as happens afterward, in buildFlightTree.
async function buildSupervisorNodes(flightMembers, flightId) {
  const flightMemberIds = flightMembers.map((m) => m.id);

  // A "Supervisor" for tree purposes is anyone in this flight who has an
  // active Supervisor-position AND at least one active Home
  // SupervisorAssignment pointing subordinates at them.
  const supervisorAssignments = await prisma.supervisorAssignment.findMany({
    where: {
      isActive: true,
      assignmentType: 'Home',
      supervisorMemberId: { in: flightMemberIds },
    },
    include: { member: true },
  });

  const bySupervisor = new Map();
  for (const assignment of supervisorAssignments) {
    const list = bySupervisor.get(assignment.supervisorMemberId) || [];
    list.push(assignment.member);
    bySupervisor.set(assignment.supervisorMemberId, list);
  }

  const supervisedMemberIds = new Set(supervisorAssignments.map((a) => a.memberId));
  const supervisorIds = new Set(bySupervisor.keys());

  const supervisorNodes = flightMembers
    .filter((m) => supervisorIds.has(m.id))
    .map((supervisor) => ({
      id: supervisor.id,
      label: displayName(supervisor),
      type: 'supervisor',
      children: bySupervisor.get(supervisor.id).map((sub) => ({
        id: sub.id,
        label: displayName(sub),
        type: 'member',
      })),
    }));

  // Anyone in the flight who is neither a supervisor nor someone's
  // subordinate (shouldn't happen with this seed data, but kept so the
  // tree never silently drops a person) gets listed directly under the
  // flight as a loose member node.
  const unassignedNodes = flightMembers
    .filter((m) => !supervisorIds.has(m.id) && !supervisedMemberIds.has(m.id))
    .map((m) => ({ id: m.id, label: displayName(m), type: 'member' }));

  return [...supervisorNodes, ...unassignedNodes];
}

// Builds one Flight node (with its Flight Chief + Supervisor/Member
// children) for the given flightId. Used both standalone (a Flight Chief's
// own dashboard) and as a child node when building a full squadron tree.
async function buildFlightTree(flightId) {
  const flight = await prisma.flight.findUnique({ where: { id: flightId } });
  if (!flight) return null;

  const flightAssignments = await prisma.memberFlightAssignment.findMany({
    where: { flightId, isActive: true },
    include: { member: true },
  });
  const flightMembers = flightAssignments.map((a) => a.member);

  // Whoever currently holds an active Flight Chief position scoped to this
  // flight (covers both a Primary Flight Chief and someone Acting in the
  // role -- PRD Chapter 2.5). Kept as a role-label lookup rather than
  // separate nodes -- see buildSupervisorNodes' comment for why a chief who
  // is *also* a supervisor needs to keep their subordinates nested.
  const flightChiefPositions = await prisma.memberPosition.findMany({
    where: {
      isActive: true,
      scopeId: flightId,
      position: { name: 'Flight Chief' },
    },
  });
  const chiefRoleByMemberId = new Map(
    flightChiefPositions.map((p) => [
      p.memberId,
      p.assignmentType === 'Acting' ? 'Acting Flight Chief' : 'Flight Chief',
    ])
  );

  const nodes = await buildSupervisorNodes(flightMembers, flightId);
  const children = nodes.map((node) =>
    chiefRoleByMemberId.has(node.id) ? { ...node, role: chiefRoleByMemberId.get(node.id) } : node
  );

  return {
    id: flight.id,
    label: `${flight.name} Flight`,
    type: 'flight',
    children,
  };
}

// Builds the full squadron tree: one node per flight, each expanded down to
// individual members. Used for Commander/Chief/First Sergeant/CSS/Deputy
// Commander dashboards (all Squadron-scoped, per PRD Chapter 2.7).
async function buildSquadronTree(squadronId) {
  const squadron = await prisma.squadron.findUnique({
    where: { id: squadronId },
    include: { flights: true },
  });
  if (!squadron) return null;

  const flightNodes = await Promise.all(squadron.flights.map((f) => buildFlightTree(f.id)));

  return {
    id: squadron.id,
    label: squadron.name,
    type: 'squadron',
    children: flightNodes.filter(Boolean),
  };
}

module.exports = { buildFlightTree, buildSquadronTree };
