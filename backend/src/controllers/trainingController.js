// ============================================================================
// trainingController.js
//
// Reference-data endpoint: the list of TrainingRequirement definitions
// (e.g. "Cyber Awareness Training"). Unlike PT records or a member's own
// training history, this isn't scoped to any particular member -- it's the
// shared catalog every submission form's dropdown reads from -- so it gets
// its own small route file instead of living under /members or /events.
// ============================================================================

const prisma = require('../config/prisma');

async function listRequirements(req, res) {
  const requirements = await prisma.trainingRequirement.findMany({
    orderBy: { name: 'asc' },
  });
  res.json({ requirements });
}

module.exports = { listRequirements };
