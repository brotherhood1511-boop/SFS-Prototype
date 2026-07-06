// ============================================================================
// authService.js
//
// Handles the "persona picker" login flow: listing the seeded demo users so
// the frontend can render one card per person, and issuing a JWT when one
// of those cards is clicked. There is no password check anywhere in here --
// see docs/vision.md's "fictional data only, no real PII" scope note for
// why that's an acceptable shortcut for this prototype.
// ============================================================================

const jwt = require('jsonwebtoken');
const prisma = require('../config/prisma');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

// Picks the most senior currently-active position to show on a persona
// card (e.g. "Flight Chief" rather than an additional duty like "Unit
// Training Monitor"). We prefer a "Primary" assignment, falling back to
// whatever's active if no Primary exists.
function pickDisplayPosition(memberPositions) {
  const primary = memberPositions.find((mp) => mp.assignmentType === 'Primary');
  return primary ? primary.position.name : memberPositions[0]?.position.name || 'Member';
}

// Returns one entry per seeded demo login, with just enough info for the
// frontend's persona-picker cards (name, rank, position, flight).
async function listPersonas() {
  const members = await prisma.member.findMany({
    where: { user: { isActive: true } },
    include: {
      user: true,
      memberPositions: {
        where: { isActive: true },
        include: { position: true },
      },
      flightAssignments: {
        where: { isActive: true },
        include: { flight: true },
      },
    },
    orderBy: [{ lastName: 'asc' }],
  });

  return members.map((member) => ({
    userId: member.user.id,
    memberId: member.id,
    name: `${member.rank} ${member.firstName} ${member.lastName}`,
    position: pickDisplayPosition(member.memberPositions),
    flight: member.flightAssignments[0]?.flight.name || null,
  }));
}

// Issues a login token for a given userId, no password required. The JWT
// payload is deliberately thin (just IDs) -- see permissionService.js for
// why we never bake role/scope into the token itself.
async function login(userId) {
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { member: true },
  });

  if (!user || !user.isActive) {
    throw new ApiError(404, 'That demo login was not found or is inactive.');
  }
  if (!user.member) {
    throw new ApiError(500, 'This user has no linked member profile -- seed data may be incomplete.');
  }

  const token = jwt.sign(
    { sub: user.id, memberId: user.member.id },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );

  return {
    token,
    user: { id: user.id, email: user.email },
    member: {
      id: user.member.id,
      name: `${user.member.rank} ${user.member.firstName} ${user.member.lastName}`,
    },
  };
}

module.exports = { listPersonas, login };
