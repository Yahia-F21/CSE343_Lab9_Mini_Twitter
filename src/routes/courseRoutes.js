const express = require("express");
const asyncHandler = require("../middleware/asyncHandler");
const courseController = require("../controllers/courseController");

// The router only maps URLs to controller functions. It does not know about
// MongoDB, validation or status codes; that keeps the routing readable.
const router = express.Router();

router.get("/", asyncHandler(courseController.listCourses));
router.post("/", asyncHandler(courseController.createCourse));
router.get("/:id", asyncHandler(courseController.getCourse));
router.put("/:id", asyncHandler(courseController.updateCourse));
router.delete("/:id", asyncHandler(courseController.deleteCourse));

module.exports = router;
