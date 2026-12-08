// Route handlers are async now that they talk to MongoDB. This wrapper
// forwards any rejected promise to Express's error handler instead of
// leaving the request hanging.
module.exports = function asyncHandler(handler) {
  return function wrapped(req, res, next) {
    Promise.resolve(handler(req, res, next)).catch(next);
  };
};
