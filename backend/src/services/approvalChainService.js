// ============================================================================
// approvalChainService.js
//
// Resolves the ordered chain of approvers for a sequential multi-stage
// ApprovalStage flow (currently only used by RECALL_INFO_UPDATED -- see
// core/rules/recallInfoUpdated.js). Every lookup here is a LIVE query
// against currently-active assignments, same philosophy as
// permissionService.computeScope(): who holds a role can change at any
// moment (a position ends, someone gets reassigned), and the chain should
// reflect reality at the moment a request is created, not a cached value.
//
// A null approverMemberId for a stage means "nobody currently holds that
// position" -- approvalEngine.createSequentialApprovalRequest() is what
// turns that into an auto-Skipped stage.
// ============================================================================

const prisma = require('../config/prisma');
const { APPROVAL_STAGE_ROLES } = require('../utils/constants');

// When more than one MemberPosition is simultaneously active for the same
// position+scope (e.g. a Primary Flight Chief plus someone else covering as
// Acting), the Acting/Temporary holder is the one actually exercising the
// role's authority right now -- prefer them over the Primary holder.
const ASSIGNMENT_PRIORITY = { Acting: 0, Temporary: 0, Primary: 1, AdditionalDuty: 2 };

async function findActiveHolder(positionName, scopeFilter, now) {
  const position = await prisma.position.findUnique({ where: { name: positionName } });
  if (!position) return null;

  const candidates = await prisma.memberPosition.findMany({
    where: {
      positionId: position.id,
      isActive: true,
      startDate: { lte: now },
      OR: [{ endDate: null }, { endDate: { gte: now } }],
      ...scopeFilter,
    },
  });
  if (candidates.length === 0) return null;

  candidates.sort(
    (a, b) => (ASSIGNMENT_PRIORITY[a.assignmentType] ?? 9) - (ASSIGNMENT_PRIORITY[b.assignmentType] ?? 9)
  );
  return candidates[0].memberId;
}

// Returns the ordered 4-stage chain for a Recall Roster submission by
// `memberId`: Supervisor -> Flight Chief -> Chief -> Commander.
async function resolveRecallRosterChain(memberId) {
  const now = new Date();

  const member = await prisma.member.findUnique({
    where: { id: memberId },
    select: { squadronId: true },
  });

  // Stage 1: the member's own Home supervisor. Flight Chiefs and Supervisors
  // deliberately have no Home SupervisorAssignment row of their own (see
  // prisma/seed.js's roster comment) -- so this naturally resolves to null
  // (auto-skip) for them, which is exactly right: there's no one "above"
  // them in a person-to-person sense until the Flight Chief stage.
  const supervisorAssignment = await prisma.supervisorAssignment.findFirst({
    where: { memberId, isActive: true, assignmentType: 'Home' },
    select: { supervisorMemberId: true },
  });

  // Stage 2: whoever currently holds Flight Chief for the member's active
  // flight. Flight Chief is scoped via MemberPosition.scopeId (the Flight's
  // id), not a cached field on Flight -- see schema.prisma's own note that
  // Flight.flightChiefMemberId is never populated in seed data.
  const flightAssignment = await prisma.memberFlightAssignment.findFirst({
    where: { memberId, isActive: true },
    select: { flightId: true },
  });
  const flightChiefMemberId = flightAssignment
    ? await findActiveHolder('Flight Chief', { scopeId: flightAssignment.flightId }, now)
    : null;

  // Stages 3 & 4: Chief/Commander are squadron-level positions with no
  // scopeId of their own -- resolve via the position holder's own
  // Member.squadronId matching the submitter's squadron.
  const squadronScope = { member: { squadronId: member.squadronId } };
  const chiefMemberId = await findActiveHolder('Chief', squadronScope, now);
  const commanderMemberId = await findActiveHolder('Commander', squadronScope, now);

  return [
    { sequence: 1, role: APPROVAL_STAGE_ROLES.SUPERVISOR, approverMemberId: supervisorAssignment?.supervisorMemberId ?? null },
    { sequence: 2, role: APPROVAL_STAGE_ROLES.FLIGHT_CHIEF, approverMemberId: flightChiefMemberId },
    { sequence: 3, role: APPROVAL_STAGE_ROLES.CHIEF, approverMemberId: chiefMemberId },
    { sequence: 4, role: APPROVAL_STAGE_ROLES.COMMANDER, approverMemberId: commanderMemberId },
  ];
}

module.exports = { resolveRecallRosterChain };
