// ============================================================================
// memberController.js
//
// Powers the org tree's drill-down: clicking a member in the tree hits
// GET /api/members/:id. Unlike the dashboard endpoint, this one DOES take
// a client-supplied id -- so it's the one place we explicitly check
// permissionService.isMemberVisible() before returning anything, instead of
// relying on "the id always means yourself."
//
// GET /api/members/:id/training lives here too (rather than a separate
// controller) since it's the same member-scoped drill-down data, just the
// full training history instead of the summary's single latest row.
// ============================================================================

const memberService = require('../services/memberService');
const permissionService = require('../services/permissionService');
const prisma = require('../config/prisma');
const ApiError = require('../utils/ApiError');

async function getMemberDetail(req, res) {
  const { id } = req.params;

  const visible = await permissionService.isMemberVisible(req.scope, id);
  if (!visible) {
    throw new ApiError(403, 'You do not have permission to view this member.');
  }

  const member = await memberService.getMemberSummary(id);
  res.json({ member });
}

async function getMemberTrainingHistory(req, res) {
  const { id } = req.params;

  const visible = await permissionService.isMemberVisible(req.scope, id);
  if (!visible) {
    throw new ApiError(403, 'You do not have permission to view this member.');
  }

  const history = await prisma.memberTraining.findMany({
    where: { memberId: id },
    include: { trainingRequirement: true },
    orderBy: { dueDate: 'desc' },
  });

  res.json({ history });
}

module.exports = { getMemberDetail, getMemberTrainingHistory };
