// End-to-end checks: calls every endpoint on a running server and compares the
// status code with the one the API is supposed to return.
// Start the server first (npm run start:memory, or npm start), then: npm test

const BASE_URL = process.env.BASE_URL || "http://localhost:3000";

const rows = [];
let failures = 0;

function check(name, expected, actual, extra = "") {
  const pass = expected === actual;
  if (!pass) failures += 1;
  rows.push({ name, expected, actual, pass, extra });
}

async function call(method, path, body) {
  const options = { method, headers: {} };
  if (body !== undefined) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(body);
  }
  const response = await fetch(BASE_URL + path, options);
  let json = null;
  const text = await response.text();
  if (text) {
    try {
      json = JSON.parse(text);
    } catch {
      json = text;
    }
  }
  return { status: response.status, json };
}

const newCourse = {
  title: "Testing Express APIs",
  description: "A course created by the test script to check the create endpoint.",
  instructor: "Yahia Hash",
  price: 19.99,
  category: "Web Development",
};

async function main() {
  // --- meta -------------------------------------------------------------
  let r = await call("GET", "/");
  check("GET / returns the API index", 200, r.status);

  r = await call("GET", "/health");
  check("GET /health reports the database connected", "connected", r.json && r.json.db);

  r = await call("GET", "/api-docs.json");
  check("GET /api-docs.json returns the OpenAPI document", "3.0.3", r.json && r.json.openapi);

  // --- courses: read ----------------------------------------------------
  r = await call("GET", "/courses");
  check("GET /courses lists courses", 200, r.status, `${Array.isArray(r.json) ? r.json.length : "?"} courses`);

  r = await call("GET", "/courses?category=Design");
  const designOnly = Array.isArray(r.json) && r.json.every((c) => c.category === "Design");
  check("GET /courses?category=Design filters by category", true, designOnly);

  r = await call("GET", "/courses?q=mongo");
  check("GET /courses?q= searches title and description", 200, r.status, `${Array.isArray(r.json) ? r.json.length : "?"} matches`);

  r = await call("GET", "/courses?instructor=heba");
  check("GET /courses?instructor= is case-insensitive", true, Array.isArray(r.json) && r.json.length > 0);

  // --- courses: create --------------------------------------------------
  r = await call("POST", "/courses", newCourse);
  check("POST /courses creates a course", 201, r.status);
  const courseId = r.json && r.json.id;
  check("POST /courses returns a string id", "string", typeof courseId);
  check("POST /courses defaults enrolledStudents to 0", 0, r.json && r.json.enrolledStudents);

  r = await call("POST", "/courses", { ...newCourse, price: undefined });
  check("POST /courses without a price is rejected", 400, r.status, firstDetail(r));

  r = await call("POST", "/courses", { ...newCourse, category: "Astrology" });
  check("POST /courses with an unknown category is rejected", 400, r.status, firstDetail(r));

  r = await call("POST", "/courses", { ...newCourse, price: -5 });
  check("POST /courses with a negative price is rejected", 400, r.status, firstDetail(r));

  r = await call("POST", "/courses", { ...newCourse, title: "ab" });
  check("POST /courses with a 2-letter title is rejected", 400, r.status, firstDetail(r));

  r = await call("POST", "/courses", {});
  check("POST /courses with an empty body is rejected", 400, r.status);

  // --- courses: read one ------------------------------------------------
  r = await call("GET", `/courses/${courseId}`);
  check("GET /courses/:id returns the course", 200, r.status);
  check("GET /courses/:id returns the right title", newCourse.title, r.json && r.json.title);

  r = await call("GET", "/courses/not-an-id");
  check("GET /courses/:id with a malformed id is rejected", 400, r.status);

  r = await call("GET", "/courses/6753a1f2c9e77c0012ab34cd");
  check("GET /courses/:id for a missing course returns 404", 404, r.status);

  // --- courses: update --------------------------------------------------
  r = await call("PUT", `/courses/${courseId}`, { price: 24.5, enrolledStudents: 12 });
  check("PUT /courses/:id updates fields", 200, r.status);
  check("PUT /courses/:id saved the new price", 24.5, r.json && r.json.price);

  r = await call("PUT", `/courses/${courseId}`, {});
  check("PUT /courses/:id with an empty body is rejected", 400, r.status);

  r = await call("PUT", `/courses/${courseId}`, { price: "cheap" });
  check("PUT /courses/:id with a bad value is rejected", 400, r.status, firstDetail(r));

  r = await call("PUT", "/courses/not-an-id", { price: 1 });
  check("PUT /courses/:id with a malformed id is rejected", 400, r.status);

  r = await call("PUT", "/courses/6753a1f2c9e77c0012ab34cd", { price: 1 });
  check("PUT /courses/:id for a missing course returns 404", 404, r.status);

  // --- courses: delete --------------------------------------------------
  r = await call("DELETE", `/courses/${courseId}`);
  check("DELETE /courses/:id deletes the course", 204, r.status);

  r = await call("GET", `/courses/${courseId}`);
  check("the deleted course is gone", 404, r.status);

  r = await call("DELETE", `/courses/${courseId}`);
  check("DELETE /courses/:id twice returns 404", 404, r.status);

  r = await call("DELETE", "/courses/not-an-id");
  check("DELETE /courses/:id with a malformed id is rejected", 400, r.status);

  // --- Lab 8 post routes still work -------------------------------------
  r = await call("POST", "/posts", { name: "Yahia", content: "Lab 9 stores this post in MongoDB." });
  check("POST /posts creates a post", 201, r.status);
  const postId = r.json && r.json.id;

  r = await call("POST", "/posts", { name: "Yahia" });
  check("POST /posts without content is rejected", 400, r.status);

  r = await call("GET", "/posts");
  check("GET /posts lists posts", 200, r.status);

  r = await call("GET", `/posts/${postId}`);
  check("GET /posts/:id returns the post", 200, r.status);

  r = await call("PUT", `/posts/${postId}`, { content: "Edited after the update endpoint." });
  check("PUT /posts/:id updates the post", 200, r.status);

  r = await call("POST", `/posts/${postId}/comments`, { comment: "First comment." });
  check("POST /posts/:id/comments adds a comment", 201, r.status);

  r = await call("GET", `/posts/${postId}/comments`);
  check("GET /posts/:id/comments lists comments", 200, r.status);

  r = await call("DELETE", `/posts/${postId}`);
  check("DELETE /posts/:id deletes the post", 204, r.status);

  r = await call("GET", "/no-such-route");
  check("an unknown route returns 404", 404, r.status);

  printTable();
  process.exit(failures === 0 ? 0 : 1);
}

function firstDetail(response) {
  const details = response.json && response.json.details;
  return details && details.length ? `${details[0].field}: ${details[0].message}` : "";
}

function printTable() {
  const widths = [
    Math.max(...rows.map((r) => r.name.length), "Case".length),
    "Expected".length,
    "Actual".length,
  ];
  const line = "-".repeat(widths[0] + widths[1] + widths[2] + 22);
  console.log(line);
  console.log(
    "Case".padEnd(widths[0]) + "  " + "Expected".padEnd(widths[1]) + "  " + "Actual".padEnd(widths[2]) + "  Result"
  );
  console.log(line);
  for (const row of rows) {
    console.log(
      row.name.padEnd(widths[0]) +
        "  " +
        String(row.expected).padEnd(widths[1]) +
        "  " +
        String(row.actual).padEnd(widths[2]) +
        "  " +
        (row.pass ? "PASS" : "FAIL") +
        (row.extra ? `  (${row.extra})` : "")
    );
  }
  console.log(line);
  console.log(`${rows.length} cases, ${rows.length - failures} passed, ${failures} failed.`);
}

main().catch((err) => {
  console.error("Test run failed:", err.message);
  console.error("Is the server running? Start it with: npm run start:memory");
  process.exit(1);
});
