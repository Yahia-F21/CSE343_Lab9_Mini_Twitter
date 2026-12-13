require("dotenv").config();

const { connectDB, disconnectDB } = require("./db");
const Course = require("./models/Course");

// Sample data for the demo. Eight Udemy-style courses across the categories.
const sampleCourses = [
  {
    title: "The Complete Node.js Bootcamp",
    description: "Build REST APIs with Express, connect them to MongoDB with Mongoose, and test every endpoint.",
    instructor: "Ahmed Hassan",
    price: 49.99,
    category: "Web Development",
    enrolledStudents: 1284,
  },
  {
    title: "Express.js and MongoDB in Practice",
    description: "Design schemas, split your routes with Express Router, and deploy a working backend.",
    instructor: "Mona Farid",
    price: 39.5,
    category: "Web Development",
    enrolledStudents: 642,
  },
  {
    title: "UI Design Foundations",
    description: "Layout, colour and type for interfaces that people can actually use.",
    instructor: "Salma Adel",
    price: 29.99,
    category: "Design",
    enrolledStudents: 318,
  },
  {
    title: "Figma for Product Teams",
    description: "Component libraries, prototypes and handoff for design and engineering teams.",
    instructor: "Salma Adel",
    price: 34.0,
    category: "Design",
    enrolledStudents: 205,
  },
  {
    title: "Digital Marketing Fundamentals",
    description: "Search, social and email campaigns measured with real analytics.",
    instructor: "Karim Nabil",
    price: 24.99,
    category: "Marketing",
    enrolledStudents: 973,
  },
  {
    title: "Data Analysis with Python",
    description: "Clean, explore and visualise data with pandas and matplotlib.",
    instructor: "Heba Mostafa",
    price: 59.0,
    category: "Data Science",
    enrolledStudents: 1560,
  },
  {
    title: "Machine Learning Basics",
    description: "Regression, classification and model evaluation with scikit-learn.",
    instructor: "Heba Mostafa",
    price: 69.0,
    category: "Data Science",
    enrolledStudents: 842,
  },
  {
    title: "Flutter Apps from Scratch",
    description: "One codebase, two platforms: build and ship a mobile app with Flutter.",
    instructor: "Omar Tarek",
    price: 44.0,
    category: "Mobile Development",
    enrolledStudents: 431,
  },
];

// Upsert by title, so running the seed twice updates the same documents
// instead of inserting duplicates. Nothing is dropped.
async function seedCourses() {
  let inserted = 0;
  let updated = 0;

  for (const course of sampleCourses) {
    const existing = await Course.findOne({ title: course.title });
    if (existing) {
      await Course.updateOne({ _id: existing._id }, course, { runValidators: true });
      updated += 1;
    } else {
      await Course.create(course);
      inserted += 1;
    }
  }

  return { inserted, updated, total: sampleCourses.length };
}

async function main() {
  await connectDB(process.env.MONGODB_URI);
  const result = await seedCourses();
  console.log(
    `Seed done: ${result.inserted} inserted, ${result.updated} updated, ${result.total} sample courses.`
  );
  await disconnectDB();
}

if (require.main === module) {
  main().catch((err) => {
    console.error(`Seed failed: ${err.message}`);
    process.exit(1);
  });
}

module.exports = { seedCourses, sampleCourses };
