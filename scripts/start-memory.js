// Runs the API against a throwaway MongoDB that lives only while this process
// runs, so the lab can be demonstrated without touching a real database.
// Start it with: npm run start:memory
require("dotenv").config();

const { MongoMemoryServer } = require("mongodb-memory-server");
const { connectDB, disconnectDB } = require("../src/db");
const { seedCourses } = require("../src/seed");
const app = require("../src/app");

const PORT = process.env.PORT || 3000;
const DB_NAME = process.env.MEMORY_DB_NAME || "cse343_lab9";

async function main() {
  const mongo = await MongoMemoryServer.create({ instance: { dbName: DB_NAME } });
  const uri = mongo.getUri(DB_NAME);

  await connectDB(uri);
  const seeded = await seedCourses();
  console.log(`Sample data: ${seeded.inserted} inserted, ${seeded.updated} updated.`);

  const server = app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Swagger UI on http://localhost:${PORT}/api-docs`);
  });

  const shutdown = async () => {
    server.close();
    await disconnectDB();
    await mongo.stop();
    process.exit(0);
  };
  process.on("SIGINT", shutdown);
  process.on("SIGTERM", shutdown);
}

main().catch((err) => {
  console.error(`Failed to start: ${err.message}`);
  process.exit(1);
});
