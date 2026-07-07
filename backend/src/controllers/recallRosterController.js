// ============================================================================
// recallRosterController.js
//
// The recall roster (PRD's emergency-recall contact list) is squadron-wide
// data, not member-scoped drill-down data -- so instead of an
// isMemberVisible() check per row, the whole route is gated by
// requireScope('Squadron') (see routes/recallRoster.routes.js). That scope
// level is held by Commander, Deputy Commander, Chief, First Sergeant, and
// CSS (see prisma/seed.js's Position rows) -- exactly the staff roles that
// would actually need to pull this list during a real recall.
// ============================================================================

const prisma = require('../config/prisma');
const memberService = require('../services/memberService');

async function listRecallRoster(req, res) {
  const entries = await prisma.recallRoster.findMany({
    where: { member: { squadronId: req.scope.squadronId } },
    include: { member: true },
    orderBy: { member: { lastName: 'asc' } },
  });

  const roster = entries.map((entry) => ({
    memberId: entry.memberId,
    name: memberService.displayName(entry.member),
    primaryPhone: entry.primaryPhone,
    secondaryPhone: entry.secondaryPhone,
    lastVerifiedDate: entry.lastVerifiedDate,
  }));

  res.json({ roster });
}

module.exports = { listRecallRoster };
