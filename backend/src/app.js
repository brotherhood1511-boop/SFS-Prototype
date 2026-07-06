// ============================================================================
// app.js
//
// Builds the Express application: middleware, routes, and the error handler.
// Deliberately does NOT start listening on a port -- that's server.js's job.
// Splitting the two makes it possible to import `app` in a future test file
// (e.g. with supertest) without actually opening a network port.
// ============================================================================

const express = require('express');
const cors = require('cors');
const routes = require('./routes');
const errorHandler = require('./middleware/errorHandler');

const app = express();

// Allow the Vite dev server (a different origin/port) to call this API, and
// parse incoming JSON request bodies.
app.use(cors());
app.use(express.json());

// A trivial health check -- handy for confirming the server is up before
// wiring anything else to it.
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api', routes);

// Anything that falls through to here hit no route at all.
app.use((req, res) => {
  res.status(404).json({ error: `No route for ${req.method} ${req.originalUrl}` });
});

// Must be registered last -- see middleware/errorHandler.js for why.
app.use(errorHandler);

module.exports = app;
