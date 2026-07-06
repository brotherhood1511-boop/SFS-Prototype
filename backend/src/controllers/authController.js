// ============================================================================
// authController.js
//
// Thin HTTP layer for auth: pulls what it needs off the request, calls into
// authService for the actual logic, and shapes the response. Controllers in
// this codebase should stay this simple -- anything more interesting than
// "read request -> call service -> send response" belongs in the service
// layer instead.
// ============================================================================

const authService = require('../services/authService');
const ApiError = require('../utils/ApiError');

// GET /api/auth/personas -- feeds the login screen's persona-picker cards.
async function getPersonas(req, res) {
  const personas = await authService.listPersonas();
  res.json({ personas });
}

// POST /api/auth/login  { userId }  -- one-click login, no password.
async function login(req, res) {
  const { userId } = req.body;
  if (!userId) {
    throw new ApiError(400, 'userId is required.');
  }
  const result = await authService.login(userId);
  res.json(result);
}

module.exports = { getPersonas, login };
