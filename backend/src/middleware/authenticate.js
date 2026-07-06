// ============================================================================
// authenticate.js
//
// Verifies the JWT sent in the "Authorization: Bearer <token>" header and,
// if valid, attaches a minimal req.user object ({ id, memberId }) for
// downstream middleware/controllers to use. Every route that needs a
// logged-in user should list this middleware before it.
//
// Deliberately does NOT look up the user or their permissions here -- that
// happens in attachScope.js, so this file has exactly one job: "is this a
// valid token, yes or no."
// ============================================================================

const jwt = require('jsonwebtoken');
const env = require('../config/env');
const ApiError = require('../utils/ApiError');

function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    return next(new ApiError(401, 'Missing or malformed Authorization header.'));
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.user = { id: payload.sub, memberId: payload.memberId };
    next();
  } catch (err) {
    next(new ApiError(401, 'Invalid or expired token.'));
  }
}

module.exports = authenticate;
