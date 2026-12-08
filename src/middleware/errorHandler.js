// Two middlewares that every route falls through when something goes wrong.

// No route matched.
function notFound(req, res) {
  res.status(404).json({ error: `route not found: ${req.method} ${req.originalUrl}` });
}

// One place that turns errors into JSON, so controllers stay short.
// Express knows this is an error handler because it takes four arguments.
function errorHandler(err, req, res, next) {
  // Mongoose refused the document because a field broke a schema rule.
  if (err.name === "ValidationError") {
    return res.status(400).json({
      error: "validation failed",
      details: Object.values(err.errors).map((e) => ({ field: e.path, message: e.message })),
    });
  }

  // A value could not be cast to the type the schema expects (e.g. credits: "abc").
  if (err.name === "CastError") {
    return res.status(400).json({
      error: `invalid value for ${err.path}`,
      details: [{ field: err.path, message: err.message }],
    });
  }

  // Unique index hit: the code already exists.
  if (err.code === 11000) {
    const fields = Object.keys(err.keyValue || {});
    return res.status(409).json({
      error: `duplicate value for ${fields.join(", ") || "unique field"}`,
      details: fields.map((field) => ({ field, message: `${err.keyValue[field]} already exists` })),
    });
  }

  // Anything else is a bug on our side.
  console.error(err);
  res.status(500).json({ error: "internal server error" });
}

module.exports = { notFound, errorHandler };
