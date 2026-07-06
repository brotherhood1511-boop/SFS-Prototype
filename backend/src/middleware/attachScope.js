// ============================================================================
// attachScope.js
//
// Runs after authenticate.js (so req.user already exists) and computes the
// current user's visibility scope fresh from the database, storing it as
// req.scope. Every controller downstream reads req.scope instead of
// re-deriving permissions itself -- that's the whole point of having one
// Permission Engine (permissionService.js) instead of scattering "is this
// user allowed to..." checks across the codebase.
// ============================================================================

const permissionService = require('../services/permissionService');

async function attachScope(req, res, next) {
  try {
    req.scope = await permissionService.computeScope(req.user.memberId);
    next();
  } catch (err) {
    next(err);
  }
}

module.exports = attachScope;
