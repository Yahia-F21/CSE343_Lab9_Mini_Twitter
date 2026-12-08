const express = require("express");
const mongoose = require("mongoose");
const courseRoutes = require("./routes/courseRoutes");
const postRoutes = require("./routes/postRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

// The Express app on its own: no database connection and no listening here,
// so tests can import it and server.js stays short.
const app = express();

// Middleware: parse JSON bodies into req.body
app.use(express.json());

// Allow the React front end (Vite dev server) to call this API
app.use((req, res, next) => {
  res.set("Access-Control-Allow-Origin", "*");
  res.set("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// Quick check that the server and the database are both alive
app.get("/health", (req, res) => {
  const states = ["disconnected", "connected", "connecting", "disconnecting"];
  res.json({
    status: "ok",
    db: states[mongoose.connection.readyState] || "unknown",
  });
});

// Resources. Each one is a router in src/routes.
app.use("/courses", courseRoutes);
app.use("/posts", postRoutes);

// Nothing matched, then the shared error handler.
app.use(notFound);
app.use(errorHandler);

module.exports = app;
