// ============================================================================
// env.js
//
// Loads variables from backend/.env (via dotenv) and re-exports them as a
// single plain object, with a couple of sane defaults. Every other file that
// needs a config value (PORT, DATABASE_URL, JWT settings) should require
// *this* module instead of reading process.env directly -- that way there's
// one place to see everything the app depends on, and one place to fix it
// if a variable is missing.
// ============================================================================

require('dotenv').config();

const env = {
  port: Number(process.env.PORT) || 4000,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET || 'persona-dev-secret-change-me',
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '12h',
};

// Fail fast and loudly if something critical is missing, rather than
// letting the app start and mysteriously break the first time someone logs
// in or a query runs.
if (!env.databaseUrl) {
  throw new Error('DATABASE_URL is not set -- check backend/.env (copy backend/.env.example if it does not exist yet).');
}

module.exports = env;
