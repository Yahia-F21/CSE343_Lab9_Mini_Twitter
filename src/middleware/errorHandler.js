// 404 for any path that no router matched.
function notFound(req, res) {
  res.status(404).json({ error: `route ${req.method} ${req.originalUrl} not found` });
}

// One place that turns every error into JSON, so controllers stay short.
function errorHandler(err, req, res, next) {
  // Mongoose schema validation -> 400 with one entry per bad field.
  if (err.name === "ValidationError") {
    return res.status(400).json({
      error: "validation failed",
      details: Object.values(err.errors).map((e) => ({
        field: e.path,
        message: e.message,
      })),
    });
  }

  // A bad ObjectId, or a value of the wrong type -> 400.
  if (err.name === "CastError") {
    return res.status(400).json({
      error: `invalid value for ${err.path}`,
      details: [{ field: err.path, message: err.message }],
    });
  }

  // A unique index rejected the write -> 409.
  if (err.code === 11000) {
    return res.status(409).json({ error: "duplicate value", details: err.keyValue });
  }

  // Anything else is our bug: log it, answer 500, never leak the stack.
  console.error(err);
  res.status(500).json({ error: "internal server error" });
}

module.exports = { notFound, errorHandler };
