// ============================================================================
// errorHandler.js
//
// Express's "error-handling middleware" -- it's recognized as one because
// it takes FOUR arguments (err, req, res, next); Express routes any error
// passed to next(err) (including ones forwarded by asyncHandler.js) here
// instead of to a normal route handler.
//
// This must be registered LAST in app.js, after all routes, or Express
// won't know to use it for errors.
// ============================================================================

function errorHandler(err, req, res, next) { // eslint-disable-line no-unused-vars
  const statusCode = err.statusCode || 500;

  // Anything unexpected (not one of our deliberate ApiError throws) gets
  // logged server-side so it's not silently swallowed, even though the
  // client just sees a generic message for 500s.
  if (statusCode >= 500) {
    console.error(err);
  }

  res.status(statusCode).json({
    error: statusCode >= 500 ? 'Internal server error' : err.message,
  });
}

module.exports = errorHandler;
