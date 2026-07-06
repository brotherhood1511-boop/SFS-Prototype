// ============================================================================
// server.js
//
// The actual entry point (`npm run dev` / `npm start` both point here).
// Starts the HTTP server, and -- once the Core Engine exists -- also starts
// its in-process worker loop so events left in "pending" get picked up even
// if the server restarted mid-processing. See core/engine/worker.js.
// ============================================================================

const app = require('./app');
const env = require('./config/env');
const worker = require('./core/engine/worker');

app.listen(env.port, () => {
  console.log(`Persona backend listening on http://localhost:${env.port}`);
});

// Starts the Core Engine's recovery sweep (see core/engine/worker.js) so
// any event stuck in "pending" -- e.g. because the server restarted right
// after it was created -- still gets processed instead of sitting there
// forever.
worker.startPollingLoop();
