require("dotenv").config();

const app = require("./src/app");
const { connectDB } = require("./src/db");

const PORT = process.env.PORT || 3000;

// Connect to MongoDB first, then start accepting requests, so the API never
// answers with a half-open database.
async function start() {
  await connectDB(process.env.MONGODB_URI);
  const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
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
}

module.exports = { start, app };
