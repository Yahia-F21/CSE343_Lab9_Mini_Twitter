require("dotenv").config();

const app = require("./src/app");
const { connectDB } = require("./src/db");

// The port comes from the environment: Railway injects PORT, Docker Compose and
// `docker run -p 5000:5000` use 5000, and 5000 is also the local default.
const PORT = process.env.PORT || 5000;
// Binding 0.0.0.0 makes the container reachable from outside; localhost would
// only answer inside the container itself.
const HOST = "0.0.0.0";

// Connect to MongoDB first, then start accepting requests, so the API never
// answers with a half-open database.
async function start() {
  await connectDB(process.env.MONGO_URI);
  const server = app.listen(PORT, HOST, () => {
    console.log(`Server running on http://${HOST}:${PORT}`);
    console.log(`Swagger UI on http://${HOST}:${PORT}/api-docs`);
  });
  return server;
}

if (require.main === module) {
  start().catch((err) => {
    // Strip credentials from the URI if Mongoose ever echoes it back.
    const message = String(err.message || err).replace(/\/\/[^@\s]*@/g, "//***@");
    console.error(`Failed to start: ${message}`);
    process.exit(1);
  });

  // Containers send SIGTERM on redeploy or `docker stop`: shut the HTTP server
  // down cleanly instead of being killed.
  const shutdown = () => {
    console.log("Shutting down...");
    process.exit(0);
  };
  process.on("SIGTERM", shutdown);
  process.on("SIGINT", shutdown);
}

module.exports = { start, app };
