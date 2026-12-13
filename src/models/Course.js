const mongoose = require("mongoose");

// The Udemy-style course document: the six fields the lab asks for.
// Validation lives here so every route (and the seed script) gets it for free.
const CATEGORIES = [
  "Web Development",
  "Design",
  "Marketing",
  "Business",
  "Data Science",
  "Mobile Development",
];

const courseSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "title is required"],
      trim: true,
      minlength: [3, "title must be at least 3 characters"],
      maxlength: [120, "title must be at most 120 characters"],
    },
    description: {
      type: String,
      required: [true, "description is required"],
      trim: true,
      minlength: [10, "description must be at least 10 characters"],
      maxlength: [1000, "description must be at most 1000 characters"],
    },
    instructor: {
      type: String,
      required: [true, "instructor is required"],
      trim: true,
      minlength: [2, "instructor must be at least 2 characters"],
      maxlength: [80, "instructor must be at most 80 characters"],
    },
    price: {
      type: Number,
      required: [true, "price is required"],
      min: [0, "price cannot be negative"],
      max: [10000, "price must be at most 10000"],
    },
    category: {
      type: String,
      required: [true, "category is required"],
      enum: {
        values: CATEGORIES,
        message: "{VALUE} is not one of the supported categories",
      },
    },
    enrolledStudents: {
      type: Number,
      default: 0,
      min: [0, "enrolledStudents cannot be negative"],
    },
  },
  {
    timestamps: true,
    // Clients get a plain string id instead of MongoDB's _id / __v.
    toJSON: {
      versionKey: false,
      transform(doc, ret) {
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      },
    },
  }
);

// Filtering by category is the common query, so it gets an index.
courseSchema.index({ category: 1 });

courseSchema.statics.CATEGORIES = CATEGORIES;

module.exports = mongoose.model("Course", courseSchema);
