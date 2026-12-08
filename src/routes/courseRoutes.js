const express = require("express");
const {
  listCourses,
  getCourse,
  createCourse,
  updateCourse,
  deleteCourse,
} = require("../controllers/courseController");

// The /courses resource. Mounted in app.js, so every path here is
// relative to /courses.
const router = express.Router();

router.route("/").get(listCourses).post(createCourse);

router.route("/:id").get(getCourse).put(updateCourse).delete(deleteCourse);

module.exports = router;
