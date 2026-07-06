// ============================================================================
// asyncHandler.js
//
// Express doesn't automatically catch errors thrown inside an `async`
// route handler -- if you `await` something that rejects and don't wrap it
// in try/catch yourself, the request just hangs instead of hitting our
// errorHandler middleware. This wrapper fixes that in one place: it calls
// your async function and, if it throws, forwards the error to `next()` for
// you, so every controller can just `throw` or let a promise reject and
// trust that errorHandler.js will turn it into a proper JSON response.
//
// Usage:
//   router.get('/thing', asyncHandler(async (req, res) => {
//     const thing = await somethingThatMightReject();
//     res.json(thing);
//   }));
// ============================================================================

function asyncHandler(fn) {
  return function wrappedHandler(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
