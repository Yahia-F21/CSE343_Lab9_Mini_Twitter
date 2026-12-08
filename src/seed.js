require("dotenv").config();

const { connectDB, disconnectDB } = require("./db");
const Course = require("./models/Course");

// Sample data for the Courses API. Codes are CSE3xx so they sit next to the
// real CSE343 courses. Re-running the script updates these by code instead
// of duplicating them, and leaves other courses alone.
const courses = [
  {
    code: "CSE343",
    title: "Software Engineering",
    description: "Software process models, requirements, design, testing and project management, with a term project.",
    credits: 3,
    instructor: "Dr. Hamdy",
    semester: "Fall 2026",
  },
  {
    code: "CSE341",
    title: "Software Testing",
    description: "Black-box and white-box testing, state-based testing, mutation testing and test-driven development.",
    credits: 3,
    instructor: "Dr. Hamdy",
    semester: "Fall 2026",
  },
  {
    code: "CSE349",
    title: "Computer Networks",
    description: "Layered network models, TCP/IP, routing, and a course project on network measurement.",
    credits: 3,
    instructor: "Dr. Mostafa",
    semester: "Fall 2026",
  },
  {
    code: "CSE382",
    title: "Software Project Management",
    description: "Planning, estimation, scheduling, risk and quality management for software projects.",
    credits: 3,
    instructor: "Dr. Nour",
    semester: "Fall 2026",
  },
  {
    code: "CSE281",
    title: "Discrete Mathematics",
    description: "Logic, sets, relations, functions, counting and graph theory for computer science.",
    credits: 3,
    instructor: "Dr. Adel",
    semester: "Spring 2027",
  },
  {
    code: "CSE111",
    title: "Introduction to Programming",
    description: "Problem solving and structured programming in Java, with weekly labs.",
    credits: 4,
    instructor: "Dr. Salma",
    semester: "Spring 2027",
  },
  {
    code: "CSE131",
    title: "Digital Logic Design",
    description: "Boolean algebra, combinational and sequential circuits, and an intro to hardware description.",
    credits: 4,
    instructor: "Dr. Tarek",
    semester: "Spring 2027",
  },
  {
    code: "CSE221",
    title: "Data Structures",
    description: "Lists, stacks, queues, trees, hash tables and graphs, with complexity analysis.",
    credits: 3,
    instructor: "Dr. Mona",
    semester: "Spring 2027",
  },
];

async function seed() {
  await connectDB(process.env.MONGODB_URI);

  const operations = courses.map((course) => ({
    updateOne: {
      filter: { code: course.code },
      update: { $set: course },
      upsert: true,
    },
  }));

  const result = await Course.bulkWrite(operations);
  const total = await Course.countDocuments();

  console.log(`Seed done: ${result.upsertedCount} inserted, ${result.modifiedCount} updated.`);
  console.log(`Courses in the database: ${total}`);
  for (const course of courses) {
    console.log(`  ${course.code} - ${course.title} (${course.semester})`);
  }
}

seed()
  .catch((err) => {
    const message = String(err.message || err).replace(/\/\/[^@\s]*@/g, "//***@");
    console.error(`Seed failed: ${message}`);
    process.exitCode = 1;
  })
  .finally(disconnectDB);
