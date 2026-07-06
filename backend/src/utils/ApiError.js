// ============================================================================
// ApiError.js
//
// A tiny custom Error subclass that carries an HTTP status code alongside
// the message. Throw one of these from a service or controller (e.g.
// `throw new ApiError(404, 'Member not found')`) and errorHandler.js will
// use `.statusCode` to pick the right HTTP response code instead of always
// returning a generic 500.
// ============================================================================

class ApiError extends Error {
  constructor(statusCode, message) {
    super(message);
    this.name = 'ApiError';
    this.statusCode = statusCode;
  }
}

module.exports = ApiError;
