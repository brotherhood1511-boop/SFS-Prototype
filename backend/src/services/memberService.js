// ============================================================================
// memberService.js
//
// Builds the "member summary" shape used everywhere a dashboard needs to
// show one person's readiness at a glance (PRD Chapter 3.3's dashboard
// summary card: name, rank, duty position, flight, supervisor, overall
// readiness %, current assignment, and the PT/training/orders/mission
// status chips).
//
// NOTE on overallReadinessPercent: this is a deliberately simple stand-in
// for the PRD's full Readiness Engine (Chapter 5/6/7.9), which would weigh
// many more factors (age category, profile exemptions, organization-
// configurable weighting, etc.). Building that properly is out of scope
// for this milestone -- see core/stages/readinessEngine.js for where the
// real calculation will eventually live.
// ============================================================================

const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');

function displayName(member) {
  return `${member.rank} ${member.firstName} ${member.lastName}`;
}

// Rough point values per status, just so the dashboard has *a* percentage
// to show. Not a real readiness formula -- see the file header note above.
const PT_STATUS_SCORES = {
  Current: 100,
  DueSoon: 80,
  OnProfile: 70,
  GracePeriod: 60,
  Overdue: 30,
  Exempt: 100,
  Inactive: 50,
};
const TRAINING_STATUS_SCORES = {
  Complete: 100,
  DueSoon: 80,
  InProgress: 70,
  PendingApproval: 70,
  NotStarted: 50,
  Overdue: 30,
  Waived: 100,
  Exempt: 100,
};

function estimateReadinessPercent(ptRecord, memberTraining) {
  const ptScore = (ptRecord && PT_STATUS_SCORES[ptRecord.status]) ?? 70;
  const trainingScore = (memberTraining && TRAINING_STATUS_SCORES[memberTraining.status]) ?? 70;
  return Math.round((ptScore + trainingScore) / 2);
}

// Fetches one member plus everything needed to render their summary card.
async function getMemberSummary(memberId) {
  const member = await prisma.member.findUnique({
    where: { id: memberId },
    include: {
      memberPositions: { where: { isActive: true }, include: { position: true } },
      flightAssignments: { where: { isActive: true }, include: { flight: true } },
      supervisedBy: {
        where: { isActive: true, assignmentType: 'Home' },
        include: { supervisorMember: true },
      },
      ptRecords: { orderBy: { testDate: 'desc' }, take: 1 },
      memberTrainings: {
        include: { trainingRequirement: true },
        orderBy: { dueDate: 'desc' },
        take: 1,
      },
      orders: { orderBy: { startDate: 'desc' }, take: 1 },
      profiles: { where: { status: 'Active' }, take: 1 },
      missionAssignments: {
        where: { status: 'Assigned' },
        include: { mission: true },
        take: 1,
      },
    },
  });

  if (!member) {
    throw new ApiError(404, 'Member not found.');
  }

  const primaryPosition = member.memberPositions.find((mp) => mp.assignmentType === 'Primary');
  const latestPt = member.ptRecords[0] || null;
  const latestTraining = member.memberTrainings[0] || null;
  const latestOrder = member.orders[0] || null;
  const activeProfile = member.profiles[0] || null;
  const activeMission = member.missionAssignments[0] || null;

  return {
    id: member.id,
    name: displayName(member),
    rank: member.rank,
    dutyPosition: primaryPosition ? primaryPosition.position.name : 'Member',
    flight: member.flightAssignments[0]?.flight.name || null,
    supervisor: member.supervisedBy[0] ? displayName(member.supervisedBy[0].supervisorMember) : null,
    dutyStatus: member.status,
    profileStatus: activeProfile ? activeProfile.status : 'None',
    currentAssignment: activeMission ? activeMission.mission.name : 'Home Station',
    overallReadinessPercent: estimateReadinessPercent(latestPt, latestTraining),
    pt: latestPt && { status: latestPt.status, dueDate: latestPt.dueDate, score: latestPt.score },
    training: latestTraining && {
      status: latestTraining.status,
      dueDate: latestTraining.dueDate,
      name: latestTraining.trainingRequirement.name,
    },
    orders: latestOrder && { status: latestOrder.status, type: latestOrder.orderType },
    mission: activeMission && { name: activeMission.mission.name, status: activeMission.status },
  };
}

// Convenience wrapper for building a list of summaries (e.g. all of a
// supervisor's team members) -- small enough at this seed data's scale that
// running the queries in parallel is plenty fast without a fancier batched
// query.
async function getMemberSummaries(memberIds) {
  return Promise.all(memberIds.map((id) => getMemberSummary(id)));
}

module.exports = { getMemberSummary, getMemberSummaries, displayName };
