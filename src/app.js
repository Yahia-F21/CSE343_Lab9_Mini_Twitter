const express = require("express");
const mongoose = require("mongoose");
const swaggerUi = require("swagger-ui-express");
const openapi = require("./openapi");
const courseRoutes = require("./routes/courseRoutes");
const postRoutes = require("./routes/postRoutes");
const { notFound, errorHandler } = require("./middleware/errorHandler");

// The Express app on its own: no database connection and no listening here,
// so tests can import it and server.js stays short.
const app = express();

// Middleware: parse JSON bodies into req.body
app.use(express.json());

// Allow the React front end to call this API. CLIENT_URL is set on the deployed
// backend (the frontend service's public URL); "*" is the local development default.
const clientUrl = process.env.CLIENT_URL || "*";
app.use((req, res, next) => {
  res.set("Access-Control-Allow-Origin", clientUrl);
  res.set("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  if (req.method === "OPTIONS") return res.sendStatus(204);
  next();
});

// Interactive API documentation generated from the OpenAPI document.
// /api-docs is the Swagger UI page, /api-docs.json is the raw spec.
app.get("/api-docs.json", (req, res) => res.json(openapi));
app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(openapi, {
    customSiteTitle: "CSE343 Lab 9 - Course Management API",
    swaggerOptions: { docExpansion: "list", defaultModelsExpandDepth: 1 },
  })
);

// A tiny landing page so the root URL points somewhere useful.
app.get("/", (req, res) => {
  res.json({
    name: "CSE343 Lab 9 - Course Management API",
    docs: "/api-docs",
    openapi: "/api-docs.json",
    health: "/api/health",
    resources: ["/courses", "/posts"],
  });
});

// Liveness probe used by Docker, Compose, Railway and the CI test. It answers
// with 200 as soon as the process is up, even before the database is connected.
app.get("/api/health", (req, res) => {
  res.json({ status: "ok" });
});

// Richer check that also reports the database state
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
