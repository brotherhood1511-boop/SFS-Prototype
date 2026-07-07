// ============================================================================
// seed.js
//
// Populates the (empty) SQLite database with a full demo squadron so the app
// can be shown to someone immediately after `npx prisma migrate dev` --
// no one has to type in data by hand to see what Persona does.
//
// Run it directly with `node prisma/seed.js`, or via `npx prisma db seed`
// (wired up through the "prisma.seed" entry in package.json).
//
// The data tells one consistent story: the 375th Security Forces Squadron,
// with a Commander/Chief/etc at the squadron level, three flights (Alpha,
// Bravo, Charlie) each with a Flight Chief, a Supervisor, and a couple of
// Members. A few extra rows exist specifically to prove out trickier PRD
// rules (an Acting position that expires, a mission that temporarily
// reassigns someone's supervisor without erasing their home supervisor, and
// one Core Engine event sitting in "pending_approval" so the Commander's
// approval queue isn't empty on first login).
// ============================================================================

const { PrismaClient } = require('@prisma/client');
const eventBus = require('../src/core/engine/eventBus');
const {
  READINESS_STATUSES,
  EVENT_TYPES,
  EVENT_STATUSES,
  APPROVAL_STATUSES,
} = require('../src/utils/constants');

const prisma = new PrismaClient();

// -- small date helpers, just for making the seed data read naturally -------
const DAY_MS = 24 * 60 * 60 * 1000;
function daysAgo(n) {
  return new Date(Date.now() - n * DAY_MS);
}
function daysFromNow(n) {
  return new Date(Date.now() + n * DAY_MS);
}

async function main() {
  // Wipe any existing data first so this script is safe to re-run while
  // you're iterating on the schema/seed during development. Order matters --
  // child tables have to go before the tables they reference.
  console.log('Clearing existing data...');
  await prisma.notification.deleteMany();
  await prisma.timelineEntry.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.approvalStage.deleteMany();
  await prisma.approvalRequest.deleteMany();
  await prisma.event.deleteMany();
  await prisma.missionAssignment.deleteMany();
  await prisma.mission.deleteMany();
  await prisma.recallRoster.deleteMany();
  await prisma.order.deleteMany();
  await prisma.memberTraining.deleteMany();
  await prisma.trainingRequirement.deleteMany();
  await prisma.profile.deleteMany();
  await prisma.pTRecord.deleteMany();
  await prisma.supervisorAssignment.deleteMany();
  await prisma.memberFlightAssignment.deleteMany();
  await prisma.memberPosition.deleteMany();
  await prisma.member.deleteMany();
  await prisma.user.deleteMany();
  await prisma.position.deleteMany();
  await prisma.flight.deleteMany();
  await prisma.squadron.deleteMany();
  await prisma.organization.deleteMany();

  // --------------------------------------------------------------------------
  // 1. Organization / Squadron / Flights
  // --------------------------------------------------------------------------
  console.log('Creating organization, squadron, and flights...');

  const org = await prisma.organization.create({
    data: { name: 'Meridian Air Force Base', type: 'Installation' },
  });

  const squadron = await prisma.squadron.create({
    data: { organizationId: org.id, name: '375th Security Forces Squadron' },
  });

  const flightNames = ['Alpha', 'Bravo', 'Charlie'];
  const flights = {};
  for (const name of flightNames) {
    flights[name] = await prisma.flight.create({
      data: { squadronId: squadron.id, name },
    });
  }

  // --------------------------------------------------------------------------
  // 2. Positions -- these describe *roles*, not people. A Member only gains
  //    a position's permissions while they hold an active MemberPosition row
  //    pointing at one of these (see step 4 below).
  // --------------------------------------------------------------------------
  console.log('Creating positions...');

  const positionDefs = [
    { name: 'Commander', scopeType: 'Squadron', isCommandPosition: true },
    { name: 'Deputy Commander', scopeType: 'Squadron', isCommandPosition: false },
    { name: 'Chief', scopeType: 'Squadron', isCommandPosition: true },
    { name: 'First Sergeant', scopeType: 'Squadron', isCommandPosition: false },
    { name: 'CSS', scopeType: 'Squadron', isCommandPosition: false },
    { name: 'Flight Chief', scopeType: 'Flight', isCommandPosition: false },
    { name: 'Supervisor', scopeType: 'Team', isCommandPosition: false },
    { name: 'Member', scopeType: 'Self', isCommandPosition: false },
    // An "Additional Duty" position -- doesn't grant extra dashboard
    // visibility on its own, it's just recorded on the member's profile,
    // per the PRD's "Unit Training Monitor" example (Chapter 6.5).
    { name: 'Unit Training Monitor', scopeType: 'Self', isCommandPosition: false },
  ];
  const positions = {};
  for (const def of positionDefs) {
    positions[def.name] = await prisma.position.create({ data: def });
  }

  // --------------------------------------------------------------------------
  // 3. People. Each entry becomes one User + one Member. `primaryPosition`
  //    and `flight`/`supervisor` (by array index, filled in below) describe
  //    how they slot into the hierarchy.
  // --------------------------------------------------------------------------
  console.log('Creating members and user logins...');

  const roster = [
    { first: 'Denise', last: 'Whitfield', rank: 'Lt Col', position: 'Commander' },
    { first: 'Anthony', last: 'Reyes', rank: 'Maj', position: 'Deputy Commander' },
    { first: 'Robert', last: 'Ellison', rank: 'CMSgt', position: 'Chief' },
    { first: 'Karen', last: 'Boyd', rank: 'SMSgt', position: 'First Sergeant' },
    { first: 'Linda', last: 'Park', rank: 'GS-9', position: 'CSS' },

    // Note: Flight Chiefs deliberately get no `supervisor` entry here.
    // Their authority over the flight comes from their Flight-scoped
    // position (see step 4 below), not from a person-to-person
    // SupervisorAssignment row -- a Supervisor's *home* supervisor is
    // whoever directly runs their team, which stops at the Supervisor
    // level. (An earlier version of this seed pointed Supervisors at their
    // Flight Chief here too, which made the org tree nest and duplicate
    // people two levels deeper than the PRD's Squadron ▶ Flight ▶
    // Supervisor ▶ Member model intends.)
    { first: 'Trevor', last: 'Nash', rank: 'MSgt', position: 'Flight Chief', flight: 'Alpha' },
    { first: 'Melissa', last: 'Ortiz', rank: 'TSgt', position: 'Supervisor', flight: 'Alpha' },
    { first: 'Jasmine', last: 'Rivera', rank: 'SrA', position: 'Member', flight: 'Alpha', supervisor: 'Melissa Ortiz', additionalDuty: 'Unit Training Monitor' },
    { first: 'Devon', last: 'Cooper', rank: 'SrA', position: 'Member', flight: 'Alpha', supervisor: 'Melissa Ortiz' },

    { first: 'Brian', last: 'Delgado', rank: 'MSgt', position: 'Flight Chief', flight: 'Bravo' },
    { first: 'Angela', last: 'Kim', rank: 'SSgt', position: 'Supervisor', flight: 'Bravo' },
    { first: 'Marcus', last: 'Torres', rank: 'A1C', position: 'Member', flight: 'Bravo', supervisor: 'Angela Kim' },
    { first: 'Sophia', last: 'Bennett', rank: 'Amn', position: 'Member', flight: 'Bravo', supervisor: 'Angela Kim' },

    { first: 'Yolanda', last: 'Price', rank: 'MSgt', position: 'Flight Chief', flight: 'Charlie' },
    { first: 'Derek', last: 'Holt', rank: 'SSgt', position: 'Supervisor', flight: 'Charlie' },
    { first: 'Natalie', last: 'Chow', rank: 'SrA', position: 'Member', flight: 'Charlie', supervisor: 'Derek Holt' },
  ];

  // First pass: create the User + Member rows for everyone (we need every
  // member to already exist before we can wire up supervisor relationships,
  // since a supervisor is just another Member).
  const members = {}; // keyed by "First Last" for easy lookup below
  for (const person of roster) {
    const email = `${person.first.toLowerCase()}.${person.last.toLowerCase()}@persona.demo`;
    const user = await prisma.user.create({
      data: { email, passwordHash: null, isActive: true },
    });
    const member = await prisma.member.create({
      data: {
        userId: user.id,
        firstName: person.first,
        lastName: person.last,
        rank: person.rank,
        // Ages are spread out a bit so PT age-category logic has something
        // realistic to eventually work with -- not used yet this milestone.
        dateOfBirth: daysAgo(365 * (22 + Math.floor(Math.random() * 15))),
        gender: 'Unspecified',
        email,
        squadronId: squadron.id,
        status: 'Active',
      },
    });
    members[`${person.first} ${person.last}`] = { ...member, user };
  }

  // --------------------------------------------------------------------------
  // 4. Position assignments -- this is what actually *grants* permissions.
  //    Everyone gets a "Primary" MemberPosition for their main role.
  // --------------------------------------------------------------------------
  console.log('Assigning positions...');

  for (const person of roster) {
    const key = `${person.first} ${person.last}`;
    const member = members[key];
    const position = positions[person.position];
    await prisma.memberPosition.create({
      data: {
        memberId: member.id,
        positionId: position.id,
        // Flight Chief's scope is their flight; everyone else's scope comes
        // from the squadron (or is purely personal, for plain Members).
        scopeId: person.flight ? flights[person.flight].id : person.position === 'Flight Chief' ? null : null,
        assignmentType: 'Primary',
        startDate: daysAgo(400),
        endDate: null,
        isActive: true,
      },
    });

    // A couple of members hold an Additional Duty on top of their primary
    // position (PRD Chapter 2.4 -- permissions stack from all active
    // positions).
    if (person.additionalDuty) {
      await prisma.memberPosition.create({
        data: {
          memberId: member.id,
          positionId: positions[person.additionalDuty].id,
          assignmentType: 'AdditionalDuty',
          startDate: daysAgo(60),
          endDate: null,
          isActive: true,
        },
      });
    }
  }

  // A Flight Chief's scopeId should actually point at their flight -- fix
  // that up now that every position row above exists (kept as a second pass
  // for clarity rather than threading flight lookups through the loop above).
  for (const person of roster) {
    if (person.position === 'Flight Chief' && person.flight) {
      const member = members[`${person.first} ${person.last}`];
      await prisma.memberPosition.updateMany({
        where: { memberId: member.id, positionId: positions['Flight Chief'].id },
        data: { scopeId: flights[person.flight].id },
      });
    }
  }

  // One Temporary/Acting position example: Melissa Ortiz (a Supervisor)
  // covers as Acting Flight Chief for Alpha for a month-long window that
  // straddles "today." Proves that temporary positions stack on top of a
  // primary position and are expected to expire automatically once endDate
  // passes (PRD Chapter 2.5).
  await prisma.memberPosition.create({
    data: {
      memberId: members['Melissa Ortiz'].id,
      positionId: positions['Flight Chief'].id,
      scopeId: flights['Alpha'].id,
      assignmentType: 'Acting',
      startDate: daysAgo(10),
      endDate: daysFromNow(20),
      isActive: true,
      approvedByUserId: members['Robert Ellison'].user.id, // approved by the Chief
    },
  });

  // --------------------------------------------------------------------------
  // 5. Home flight assignments -- everyone assigned to a flight (Flight
  //    Chief, Supervisor, and Members alike) gets a MemberFlightAssignment
  //    row. Squadron-level leaders (Commander, Chief, etc.) don't have one --
  //    their scope is the whole squadron, not a single flight.
  // --------------------------------------------------------------------------
  console.log('Assigning home flights...');

  for (const person of roster) {
    if (person.flight) {
      const member = members[`${person.first} ${person.last}`];
      await prisma.memberFlightAssignment.create({
        data: {
          memberId: member.id,
          flightId: flights[person.flight].id,
          startDate: daysAgo(400),
          endDate: null,
          isActive: true,
        },
      });
    }
  }

  // --------------------------------------------------------------------------
  // 6. Home supervisor assignments.
  // --------------------------------------------------------------------------
  console.log('Assigning supervisors...');

  for (const person of roster) {
    if (person.supervisor) {
      const member = members[`${person.first} ${person.last}`];
      const supervisor = members[person.supervisor];
      await prisma.supervisorAssignment.create({
        data: {
          memberId: member.id,
          supervisorMemberId: supervisor.id,
          assignmentType: 'Home',
          startDate: daysAgo(400),
          endDate: null,
          isActive: true,
        },
      });
    }
  }

  // --------------------------------------------------------------------------
  // 7. A mission that temporarily reassigns someone's supervisor. A1C
  //    Torres's *home* supervisor (Angela Kim, created above) is left
  //    completely untouched -- this MissionAssignment just layers a
  //    temporary supervisor on top of it for the mission's duration,
  //    proving PRD Chapter 3.2's "temporary assignments never overwrite
  //    home assignments."
  // --------------------------------------------------------------------------
  console.log('Creating a mission with a temporary reassignment...');

  const mission = await prisma.mission.create({
    data: {
      squadronId: squadron.id,
      name: 'Exercise Vigilant Guard',
      type: 'Exercise',
      startDate: daysAgo(5),
      endDate: daysFromNow(10),
      status: 'Active',
      missionLeaderMemberId: members['Trevor Nash'].id,
    },
  });

  await prisma.missionAssignment.create({
    data: {
      missionId: mission.id,
      memberId: members['Marcus Torres'].id,
      // Temporarily supervised by Derek Holt (Charlie's supervisor) for the
      // exercise, instead of his home supervisor Angela Kim.
      temporarySupervisorMemberId: members['Derek Holt'].id,
      startDate: daysAgo(5),
      endDate: daysFromNow(10),
      status: 'Assigned',
    },
  });

  // --------------------------------------------------------------------------
  // 8. Readiness placeholder data -- PT records, training, orders, and
  //    recall roster info for every member, so every dashboard has
  //    something real to show. Statuses are deliberately varied so all of
  //    the readiness colors (PRD Chapter 4.13) show up somewhere in the demo.
  // --------------------------------------------------------------------------
  console.log('Creating PT records, training, orders, and recall roster entries...');

  const ptStatusCycle = [
    READINESS_STATUSES.CURRENT,
    READINESS_STATUSES.DUE_SOON,
    READINESS_STATUSES.GRACE_PERIOD,
    READINESS_STATUSES.OVERDUE,
  ];

  const trainingRequirement = await prisma.trainingRequirement.create({
    data: {
      name: 'Cyber Awareness Training',
      category: 'Annual Training',
      recurrenceDays: 365,
      requiresApproval: true,
    },
  });
  // A second requirement with a different approval policy, so the demo can
  // show both paths through core/rules/trainingCompleted.js: this one
  // auto-processes (no Commander/Chief sign-off needed), Cyber Awareness
  // above always needs approval.
  const noApprovalTrainingRequirement = await prisma.trainingRequirement.create({
    data: {
      name: 'Self-Aid & Buddy Care',
      category: 'Annual Training',
      recurrenceDays: 365,
      requiresApproval: false,
    },
  });
  const trainingStatusCycle = ['Complete', 'DueSoon', 'Overdue', 'NotStarted'];

  // Sophia Bennett is deliberately left with NO PT record, NO MemberTraining
  // rows, and a blank RecallRoster entry (no phone numbers, no verified
  // date) -- a completely blank slate. This gives manual testing (via the
  // UI's submission forms, and manual recall-roster data entry) a member who
  // can be moved between statuses/filled in from scratch, instead of every
  // seeded member already having data to work around.
  const blankSlateMember = 'Sophia Bennett';

  let i = 0;
  for (const key of Object.keys(members)) {
    const member = members[key];

    if (key !== blankSlateMember) {
      const status = ptStatusCycle[i % ptStatusCycle.length];

      await prisma.pTRecord.create({
        data: {
          memberId: member.id,
          testDate: daysAgo(60),
          score: status === READINESS_STATUSES.OVERDUE ? null : 85 + (i % 10),
          status,
          dueDate: daysFromNow(status === READINESS_STATUSES.OVERDUE ? -10 : 30),
          expirationDate: daysFromNow(180),
          ageAtTest: 22 + (i % 15),
        },
      });

      const trainingStatus = trainingStatusCycle[i % trainingStatusCycle.length];
      await prisma.memberTraining.create({
        data: {
          memberId: member.id,
          trainingRequirementId: trainingRequirement.id,
          status: trainingStatus,
          assignedDate: daysAgo(300),
          dueDate: daysFromNow(trainingStatus === 'Overdue' ? -5 : 45),
          completedDate: trainingStatus === 'Complete' ? daysAgo(20) : null,
          expirationDate: trainingStatus === 'Complete' ? daysFromNow(345) : null,
        },
      });
    }

    await prisma.recallRoster.create({
      data: key === blankSlateMember
        ? { memberId: member.id }
        : {
          memberId: member.id,
          primaryPhone: `555-01${String(10 + i).padStart(2, '0')}`,
          secondaryPhone: `555-02${String(10 + i).padStart(2, '0')}`,
          lastVerifiedDate: daysAgo(15),
        },
    });

    i += 1;
  }

  // A couple of sample orders, just so the Orders widget has something to
  // display.
  await prisma.order.create({
    data: {
      memberId: members['Marcus Torres'].id,
      orderType: 'TDY',
      startDate: daysAgo(5),
      endDate: daysFromNow(10),
      status: 'Active',
    },
  });
  await prisma.order.create({
    data: {
      memberId: members['Natalie Chow'].id,
      orderType: 'PCS',
      startDate: daysFromNow(60),
      endDate: null,
      status: 'Pending',
    },
  });

  // --------------------------------------------------------------------------
  // 9. Core Engine proof data.
  //
  //    (a) One TRAINING_COMPLETED event submitted for real through
  //        eventBus.writeEvent(), for the no-approval-required requirement --
  //        since trainingCompleted.js's rule handler now actually exists,
  //        this runs the *real* pipeline (Rules Engine -> apply() ->
  //        Audit/Timeline/Notification Engines -> "processed") instead of
  //        hand-crafting matching Event/AuditLog/TimelineEntry rows the way
  //        this used to work before a handler existed. Shows what a
  //        completed Core Engine cycle looks like using the real code path.
  //    (b) Two events sitting in "pending_approval" right now, each with its
  //        own ApprovalRequest -- one PT, one Training (the
  //        approval-required requirement) -- so the Commander/Chief's
  //        approval queue has more than one thing in it the very first time
  //        someone logs in and looks.
  // --------------------------------------------------------------------------
  console.log('Creating Core Engine demo events...');

  // The PT pending-approval example is still hand-crafted directly via this
  // file's own PrismaClient -- same reasoning as before (see the Explore
  // notes this plan was built from): it's just seed dressing, not meant to
  // exercise the real Rules/Approval Engine code at seed time.
  const pendingEvent = await prisma.event.create({
    data: {
      eventType: EVENT_TYPES.PT_RECORDED,
      module: 'PT',
      memberId: members['Jasmine Rivera'].id,
      // Submitted by her supervisor, Melissa Ortiz.
      createdByUserId: members['Melissa Ortiz'].user.id,
      payload: { score: 92.4, testDate: daysAgo(1).toISOString() },
      status: EVENT_STATUSES.PENDING_APPROVAL,
      attempts: 1,
    },
  });
  await prisma.approvalRequest.create({
    data: {
      eventId: pendingEvent.id,
      requestedByUserId: members['Melissa Ortiz'].user.id,
      approvalStatus: APPROVAL_STATUSES.PENDING_APPROVAL,
      priority: 'Normal',
    },
  });

  // The two Training events below are different: trainingCompleted.js's rule
  // handler now actually exists, so these go through eventBus.writeEvent()
  // for real instead of being hand-crafted -- this is the last thing main()
  // does, specifically so nothing else in this script issues further writes
  // through its own separate PrismaClient while these are still being
  // processed asynchronously (see eventBus.js: writeEvent() only awaits the
  // Event row's creation, then fires the actual pipeline run via
  // `setImmediate` through the app's *shared* client instance -- a different
  // connection than this file's local `prisma`).
  //
  // (a) Auto-processed: Self-Aid & Buddy Care doesn't require approval, so
  // this event runs all the way through applyAndFinalize() immediately --
  // shows what a completed Core Engine cycle looks like using the real code
  // path (Rules Engine -> apply() -> Audit/Timeline/Notification Engines),
  // instead of hand-crafting matching rows the way this used to work before
  // a handler existed.
  await eventBus.writeEvent({
    eventType: EVENT_TYPES.TRAINING_COMPLETED,
    module: 'Training',
    memberId: members['Devon Cooper'].id,
    createdByUserId: members['Devon Cooper'].user.id,
    payload: {
      trainingRequirementId: noApprovalTrainingRequirement.id,
      trainingRequirementName: noApprovalTrainingRequirement.name,
      completedDate: daysAgo(30).toISOString(),
    },
  });

  // (b) Requires approval: Cyber Awareness Training does, so this event
  // stops at "pending_approval" and waits in the queue too, submitted by
  // Devon's supervisor Melissa Ortiz -- same relationship as the PT example
  // above. Gives the Commander/Chief's approval queue two things in it (PT
  // and Training) the very first time someone logs in and looks.
  await eventBus.writeEvent({
    eventType: EVENT_TYPES.TRAINING_COMPLETED,
    module: 'Training',
    memberId: members['Devon Cooper'].id,
    createdByUserId: members['Melissa Ortiz'].user.id,
    payload: {
      trainingRequirementId: trainingRequirement.id,
      trainingRequirementName: trainingRequirement.name,
      completedDate: daysAgo(1).toISOString(),
    },
  });

  // Give those two fire-and-forget pipeline runs a moment to actually finish
  // (they're each a handful of awaited DB calls) before this function
  // returns and .finally() disconnects this file's own client below.
  await new Promise((resolve) => setTimeout(resolve, 500));

  console.log('Seed complete!');
  console.log(`  Organization: ${org.name}`);
  console.log(`  Squadron: ${squadron.name}`);
  console.log(`  Members seeded: ${Object.keys(members).length}`);
  console.log('  Demo logins are listed by GET /api/auth/personas once the server is running.');
}

main()
  .catch((err) => {
    console.error('Seeding failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
