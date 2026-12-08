// End-to-end check of every endpoint against a running server.
// Start the server first (npm start), then run: npm test
// The script prints a table of expected vs actual status for each request.
// It creates two records with codes CSE901/CSE902 and deletes them again, so
// it is safe to re-run against the same database.

const BASE = (process.env.BASE_URL || "http://localhost:3000").replace(/\/$/, "");

const results = [];
let failed = 0;
const evidence = {};

async function request(method, path, body) {
  const res = await fetch(BASE + path, {
    method,
    headers: body === undefined ? undefined : { "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  const text = await res.text();
  let parsed = null;
  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = text;
    }
  }
  return { status: res.status, body: parsed };
}

// One row in the table. `check` can throw to fail the row even when the
// status code is the expected one.
async function test({ method, path, body, expect, note = "", check, record }) {
  let response;
  try {
    response = await request(method, path, body);
  } catch (err) {
    failed += 1;
    results.push({ method, path, expect, actual: "no response", ok: false, note: err.message });
    return null;
  }

  let ok = response.status === expect;
  let problem = "";
  if (ok && check) {
    try {
      check(response.body);
    } catch (err) {
      ok = false;
      problem = err.message;
    }
  }

  if (!ok) failed += 1;
  results.push({
    method,
    path,
    expect,
    actual: response.status,
    ok,
    note: problem || note,
  });

  if (record) evidence[record] = response.body;
  return response;
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function run() {
  console.log(`Testing ${BASE}\n`);

  // --- health -------------------------------------------------------------
  await test({
    method: "GET",
    path: "/health",
    expect: 200,
    check: (b) => assert(b.db === "connected", `db is "${b.db}", not connected`),
    note: "server up, Mongo connected",
  });

  // --- courses: read ------------------------------------------------------
  await test({
    method: "GET",
    path: "/courses",
    expect: 200,
    check: (b) => {
      assert(Array.isArray(b), "response is not an array");
      assert(b.length >= 8, `expected the 8 seeded courses, got ${b.length}`);
      assert(b[0].id && b[0]._id === undefined, "id missing or _id leaked");
    },
    note: "seeded courses, ids mapped from _id",
  });

  await test({
    method: "GET",
    path: "/courses?semester=Fall%202026",
    expect: 200,
    check: (b) => {
      assert(b.length >= 4, `expected Fall 2026 courses, got ${b.length}`);
      assert(b.every((c) => c.semester === "Fall 2026"), "a course from another semester came back");
    },
    note: "filter by semester",
  });

  await test({
    method: "GET",
    path: "/courses?q=testing",
    expect: 200,
    check: (b) => {
      assert(b.length >= 1, "search found nothing");
      assert(
        b.every((c) => /testing/i.test([c.code, c.title, c.description, c.instructor].join(" "))),
        "a result does not contain the search text"
      );
    },
    note: "free-text search on code/title/description/instructor",
  });

  await test({
    method: "GET",
    path: "/courses?instructor=Hamdy&semester=Fall%202026",
    expect: 200,
    check: (b) => assert(b.length >= 1, "no courses for that instructor"),
    note: "two filters at once",
  });

  // --- courses: create ----------------------------------------------------
  const created = await test({
    method: "POST",
    path: "/courses",
    body: {
      code: "cse901",
      title: "Testing APIs End to End",
      description: "A throwaway course created by tests/api.test.js.",
      credits: 3,
      instructor: "Test Instructor",
      semester: "Fall 2026",
    },
    expect: 201,
    check: (b) => {
      assert(b.id, "no id in the created course");
      assert(b.code === "CSE901", `code was not uppercased, got "${b.code}"`);
      assert(b.createdAt && b.updatedAt, "timestamps missing");
    },
    note: "lowercase code stored as CSE901",
    record: "create-201",
  });
  const courseId = created && created.body && created.body.id;

  await test({
    method: "POST",
    path: "/courses",
    body: { code: "CSE901", title: "Duplicate Code", credits: 3, semester: "Fall 2026" },
    expect: 409,
    note: "unique index on code",
    record: "duplicate-409",
  });

  await test({
    method: "POST",
    path: "/courses",
    body: { code: "CSE902", title: "Missing Credits", semester: "Fall 2026" },
    expect: 400,
    check: (b) => assert(Array.isArray(b.details) && b.details.length > 0, "no field details in the error body"),
    note: "credits is required",
    record: "validation-400",
  });

  await test({
    method: "POST",
    path: "/courses",
    body: { code: "CSE902", title: "Too Many Credits", credits: 9, semester: "Fall 2026" },
    expect: 400,
    note: "credits max is 6",
  });

  await test({
    method: "POST",
    path: "/courses",
    body: { code: "NOTACODE", title: "Bad Code", credits: 3, semester: "Fall 2026" },
    expect: 400,
    note: "code must look like CSE343",
  });

  // --- courses: read one --------------------------------------------------
  await test({
    method: "GET",
    path: `/courses/${courseId}`,
    expect: 200,
    check: (b) => assert(b.id === courseId && b.code === "CSE901", "wrong course returned"),
    note: "fetch the course just created",
  });

  await test({
    method: "GET",
    path: "/courses/0123456789abcdef01234567",
    expect: 404,
    note: "valid ObjectId, no such course",
  });

  await test({
    method: "GET",
    path: "/courses/not-an-id",
    expect: 400,
    note: "malformed id rejected before the query",
  });

  // --- courses: update ----------------------------------------------------
  await test({
    method: "PUT",
    path: `/courses/${courseId}`,
    body: { credits: 4, instructor: "Dr. Updated" },
    expect: 200,
    check: (b) => {
      assert(b.credits === 4, `credits is ${b.credits}, expected 4`);
      assert(b.instructor === "Dr. Updated", "instructor was not updated");
      assert(b.title === "Testing APIs End to End", "an untouched field changed");
    },
    note: "partial update, other fields untouched",
    record: "update-200",
  });

  await test({
    method: "PUT",
    path: `/courses/${courseId}`,
    body: {},
    expect: 400,
    note: "empty body rejected",
  });

  await test({
    method: "PUT",
    path: `/courses/${courseId}`,
    body: { credits: 12 },
    expect: 400,
    note: "validation still runs on update",
  });

  await test({
    method: "PUT",
    path: "/courses/0123456789abcdef01234567",
    body: { title: "Ghost Course" },
    expect: 404,
    note: "update of a missing course",
  });

  // --- courses: delete ----------------------------------------------------
  await test({
    method: "DELETE",
    path: `/courses/${courseId}`,
    expect: 204,
    note: "no content on delete",
  });

  await test({
    method: "GET",
    path: `/courses/${courseId}`,
    expect: 404,
    note: "gone after delete",
  });

  await test({
    method: "DELETE",
    path: `/courses/${courseId}`,
    expect: 404,
    note: "deleting twice",
  });

  // --- the Lab 8 mini-Twitter routes still work ---------------------------
  const post = await test({
    method: "POST",
    path: "/posts",
    body: { name: "Yahia", content: "Lab 9 smoke test post" },
    expect: 201,
    check: (b) => assert(b.id && b.comments.length === 0, "post shape is wrong"),
    note: "post saved to MongoDB",
  });
  const postId = post && post.body && post.body.id;

  await test({
    method: "POST",
    path: "/posts",
    body: { name: "Yahia" },
    expect: 400,
    note: "content is required",
  });

  await test({
    method: "GET",
    path: "/posts",
    expect: 200,
    check: (b) => assert(b.some((p) => p.id === postId), "the new post is not in the list"),
    note: "list includes the new post",
  });

  await test({
    method: "POST",
    path: `/posts/${postId}/comments`,
    body: { comment: "First comment" },
    expect: 201,
    check: (b) => assert(b.comment === "First comment", "comment body is wrong"),
    note: "comment added to the post",
  });

  await test({
    method: "GET",
    path: `/posts/${postId}/comments`,
    expect: 200,
    check: (b) => assert(b.length === 1 && b[0].comment === "First comment", "comments did not come back"),
    note: "same response shape as Lab 8",
  });

  await test({
    method: "DELETE",
    path: `/posts/${postId}`,
    expect: 204,
    note: "post and its comments removed",
  });

  await test({
    method: "GET",
    path: `/posts/${postId}`,
    expect: 404,
    note: "gone after delete",
  });

  await test({
    method: "GET",
    path: "/nope",
    expect: 404,
    check: (b) => assert(typeof b.error === "string", "unknown route did not return a JSON error"),
    note: "unknown route returns JSON, not HTML",
  });

  // --- table --------------------------------------------------------------
  const width = (rows, key) => Math.max(...rows.map((r) => String(r[key]).length), key.length);
  const cols = ["method", "path", "expect", "actual", "note"];
  const widths = Object.fromEntries(cols.map((c) => [c, width(results, c)]));
  const line = (r) =>
    [
      String(r.method).padEnd(widths.method),
      String(r.path).padEnd(widths.path),
      String(r.expect).padEnd(widths.expect),
      String(r.actual).padEnd(widths.actual),
      r.ok ? "PASS" : "FAIL",
      r.note,
    ].join("  ");

  console.log(line({ method: "METHOD", path: "PATH", expect: "EXPECT", actual: "ACTUAL", ok: true, note: "NOTE" }));
  console.log("-".repeat(96));
  for (const row of results) console.log(line(row));
  console.log("-".repeat(96));
  console.log(`${results.length - failed}/${results.length} passed`);

  console.log("\nResponse bodies worth reading:");
  for (const [name, body] of Object.entries(evidence)) {
    console.log(`\n[${name}]\n${JSON.stringify(body, null, 2)}`);
  }

  if (failed > 0) process.exitCode = 1;
}

run().catch((err) => {
  console.error("Test run crashed:", err);
  process.exitCode = 1;
});
