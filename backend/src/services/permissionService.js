// ============================================================================
// permissionService.js
//
// This is the "Permission Engine" from docs/PRD.md Chapter 7.8, and the
// single most important file for Persona's "permissions belong to
// positions, not people" rule (PRD Chapter 2.2).
//
// computeScope() is called fresh on every request (see middleware/
// attachScope.js) rather than once at login time. That's deliberate: a
// Member's Acting/Temporary positions can expire at any moment, and we want
// their access to shrink back down automatically the instant that happens
// -- not just the next time they happen to log out and back in.
// ============================================================================

const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');
const { SCOPE_LEVELS } = require('../utils/constants');

// Given a member's currently-active positions, figure out the single
// broadest scope level they're entitled to. E.g. someone who is both a
// "Member" (Self) and, via an Acting assignment, a "Flight Chief" (Flight)
// should see the Flight-level view -- permissions stack, and we always show
// the widest one that currently applies (PRD Chapter 2.4).
function findBroadestScope(activePositions) {
  let bestLevel = 'Self';
  let bestRank = SCOPE_LEVELS.indexOf('Self');
  for (const memberPosition of activePositions) {
    const rank = SCOPE_LEVELS.indexOf(memberPosition.position.scopeType);
    if (rank > bestRank) {
      bestRank = rank;
      bestLevel = memberPosition.position.scopeType;
    }
  }
  return bestLevel;
}

// The main entry point: given a memberId, return everything a route handler
// needs to know about what that member is allowed to see.
async function computeScope(memberId) {
  const now = new Date();

  const member = await prisma.member.findUnique({
    where: { id: memberId },
    select: { id: true, squadronId: true },
  });
  if (!member) {
    throw new ApiError(404, 'Member not found.');
  }

  // Only positions that are marked active AND whose date window actually
  // covers "right now" count. This is the query that makes expired
  // Acting/Temporary positions stop granting access automatically.
  const activePositions = await prisma.memberPosition.findMany({
    where: {
      memberId,
      isActive: true,
      startDate: { lte: now },
      OR: [{ endDate: null }, { endDate: { gte: now } }],
    },
    include: { position: true },
  });

  const canApprove = activePositions.some((mp) => mp.position.isCommandPosition);

  if (activePositions.length === 0) {
    // No active position at all (shouldn't normally happen for a seeded
    // demo user, but handled defensively) -- fall back to the narrowest
    // possible scope rather than throwing.
    return {
      level: 'Self',
      memberId,
      flightId: null,
      squadronId: member.squadronId,
      supervisedMemberIds: [],
      canApprove: false,
    };
  }

  const level = findBroadestScope(activePositions);

  // Resolve the concrete ID(s) needed to actually filter data at this level.
  let flightId = null;
  if (level === 'Flight') {
    const flightPosition = activePositions.find(
      (mp) => mp.position.scopeType === 'Flight' && mp.scopeId
    );
    flightId = flightPosition ? flightPosition.scopeId : null;
  }

  let supervisedMemberIds = [];
  if (level === 'Team') {
    const subordinates = await prisma.supervisorAssignment.findMany({
      where: { supervisorMemberId: memberId, isActive: true, assignmentType: 'Home' },
      select: { memberId: true },
    });
    supervisedMemberIds = subordinates.map((s) => s.memberId);
  }

  return {
    level,
    memberId,
    flightId,
    squadronId: member.squadronId,
    supervisedMemberIds,
    canApprove,
  };
}

// Used when a route accepts a target member id (e.g. GET /api/members/:id)
// to check whether the requester's scope actually covers that member,
// instead of trusting the client. This is the enforcement point that stops
// a Flight Chief from viewing another flight's members just by guessing an
// id.
async function isMemberVisible(scope, targetMemberId) {
  if (scope.memberId === targetMemberId) return true;

  if (scope.level === 'Squadron') {
    const target = await prisma.member.findUnique({
      where: { id: targetMemberId },
      select: { squadronId: true },
    });
    return !!target && target.squadronId === scope.squadronId;
  }

  if (scope.level === 'Flight') {
    const assignment = await prisma.memberFlightAssignment.findFirst({
      where: { memberId: targetMemberId, flightId: scope.flightId, isActive: true },
    });
    return !!assignment;
  }

  if (scope.level === 'Team') {
    return scope.supervisedMemberIds.includes(targetMemberId);
  }

  // "Self" scope never grants visibility into anyone else.
  return false;
}

module.exports = { computeScope, isMemberVisible };
