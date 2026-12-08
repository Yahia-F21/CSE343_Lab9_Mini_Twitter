const mongoose = require("mongoose");
const Course = require("../models/Course");
const asyncHandler = require("../middleware/asyncHandler");

// Only these fields can be set from a request body, so a client cannot
// write _id, createdAt, updatedAt or anything else by accident.
const FIELDS = ["code", "title", "description", "credits", "instructor", "semester"];
const pickFields = (body = {}) => {
  const picked = {};
  for (const field of FIELDS) {
    if (body[field] !== undefined) picked[field] = body[field];
  }
  return picked;
};

// User input goes into a RegExp, so escape the characters that would
// otherwise be read as regex syntax.
const escapeRegex = (text) => String(text).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// GET /courses?semester=Fall 2026&instructor=Hamdy&q=testing
const listCourses = asyncHandler(async (req, res) => {
  const { semester, instructor, q } = req.query;
  const filter = {};

  if (semester) filter.semester = semester;
  if (instructor) filter.instructor = new RegExp(escapeRegex(instructor), "i");
  if (q) {
    const search = new RegExp(escapeRegex(q), "i");
    filter.$or = [{ code: search }, { title: search }, { description: search }, { instructor: search }];
  }

  const courses = await Course.find(filter).sort({ code: 1 });
  res.json(courses);
});

// GET /courses/:id
const getCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: "invalid course id" });
  }

  const course = await Course.findById(id);
  if (!course) return res.status(404).json({ error: "course not found" });

  res.json(course);
});

// POST /courses
const createCourse = asyncHandler(async (req, res) => {
  const course = await Course.create(pickFields(req.body));
  res.status(201).json(course);
});

// PUT /courses/:id - updates the fields you send, leaves the rest alone.
const updateCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: "invalid course id" });
  }

  const updates = pickFields(req.body);
  if (Object.keys(updates).length === 0) {
    return res.status(400).json({ error: "send at least one field to update" });
  }

  const course = await Course.findByIdAndUpdate(id, updates, {
    new: true,
    runValidators: true,
  });
  if (!course) return res.status(404).json({ error: "course not found" });

  res.json(course);
});

// DELETE /courses/:id
const deleteCourse = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) {
    return res.status(400).json({ error: "invalid course id" });
  }

  const course = await Course.findByIdAndDelete(id);
  if (!course) return res.status(404).json({ error: "course not found" });

  res.status(204).end();
});

module.exports = { listCourses, getCourse, createCourse, updateCourse, deleteCourse };
