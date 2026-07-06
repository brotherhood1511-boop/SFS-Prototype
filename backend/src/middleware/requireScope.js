// ============================================================================
// requireScope.js
//
// Middleware factories that gate a route based on req.scope (set by
// attachScope.js, which must run before either of these). Two flavors:
//
//   requireScope('Flight')  -- caller's scope level must be at least this
//                              broad (Flight, Squadron, ... per
//                              utils/constants.js's SCOPE_LEVELS order).
//   requireApprover         -- caller must currently hold a command
//                              position (Commander or Chief), regardless of
//                              their scope level, since approval authority
//                              (PRD Chapter 9.4) isn't just "broad scope."
// ============================================================================

const ApiError = require('../utils/ApiError');
const { SCOPE_LEVELS } = require('../utils/constants');

function requireScope(minLevel) {
  const minRank = SCOPE_LEVELS.indexOf(minLevel);
  return function scopeGate(req, res, next) {
    const callerRank = SCOPE_LEVELS.indexOf(req.scope.level);
    if (callerRank < minRank) {
      return next(new ApiError(403, `This action requires ${minLevel}-level visibility or broader.`));
    }
    next();
  };
}

function requireApprover(req, res, next) {
  if (!req.scope.canApprove) {
    return next(new ApiError(403, 'Only the Commander or Chief may approve or reject requests.'));
  }
  next();
}

module.exports = { requireScope, requireApprover };
