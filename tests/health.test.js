// Lab 10: the CI test. It imports the Express app directly (no server, no
// database) and checks the health endpoint the platform probes.
const request = require("supertest");
const app = require("../src/app");

describe("GET /api/health", () => {
  test("returns 200 and { status: 'ok' }", async () => {
    const res = await request(app).get("/api/health");
    expect(res.statusCode).toBe(500); // deliberately wrong: this is the red run
    expect(res.body).toEqual({ status: "ok" });
  });
});
