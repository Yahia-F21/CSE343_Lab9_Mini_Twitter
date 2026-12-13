const mongoose = require("mongoose");
const Course = require("../models/Course");

// Turn "web dev" into a case-insensitive pattern that is safe to use in a
// regex: every regex special character is escaped first.
function toSearchPattern(text) {
  const escaped = String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  return new RegExp(escaped, "i");
}

// GET /courses  -> every course, optionally filtered.
// Query: category, instructor, q (searches title, description, instructor)
async function listCourses(req, res) {
  const filter = {};
  if (req.query.category) filter.category = req.query.category;
  if (req.query.instructor) filter.instructor = toSearchPattern(req.query.instructor);
  if (req.query.q) {
    const pattern = toSearchPattern(req.query.q);
    filter.$or = [
      { title: pattern },
      { description: pattern },
      { instructor: pattern },
    ];
  }

  const courses = await Course.find(filter).sort({ createdAt: -1 });
  res.json(courses);
}

// GET /courses/:id
async function getCourse(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "invalid course id" });
  }
  const course = await Course.findById(req.params.id);
  if (!course) return res.status(404).json({ error: "course not found" });
  res.json(course);
}

// POST /courses
async function createCourse(req, res) {
  const course = await Course.create(req.body);
  res.status(201).json(course);
}

// PUT /courses/:id  -> partial update of any subset of the fields.
async function updateCourse(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "invalid course id" });
  }
  if (!req.body || Object.keys(req.body).length === 0) {
    return res.status(400).json({ error: "request body is empty" });
  }

  const course = await Course.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });
  if (!course) return res.status(404).json({ error: "course not found" });
  res.json(course);
}

// DELETE /courses/:id
async function deleteCourse(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    return res.status(400).json({ error: "invalid course id" });
  }
  const course = await Course.findByIdAndDelete(req.params.id);
  if (!course) return res.status(404).json({ error: "course not found" });
  res.status(204).end();
}

module.exports = {
  listCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
};
