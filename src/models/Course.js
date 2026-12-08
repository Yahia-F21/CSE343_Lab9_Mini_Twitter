const mongoose = require("mongoose");

// A course in the catalogue. The schema is also the validation layer:
// anything that does not match these rules is rejected before it reaches
// MongoDB, and the controller turns that rejection into a 400 response.
const courseSchema = new mongoose.Schema(
  {
    code: {
      type: String,
      required: [true, "code is required"],
      unique: true,
      trim: true,
      uppercase: true,
      match: [/^[A-Z]{2,4}[0-9]{3,4}$/, "code must look like CSE343"],
    },
    title: {
      type: String,
      required: [true, "title is required"],
      trim: true,
      minlength: [3, "title must be at least 3 characters"],
      maxlength: [120, "title must be at most 120 characters"],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [1000, "description must be at most 1000 characters"],
      default: "",
    },
    credits: {
      type: Number,
      required: [true, "credits is required"],
      min: [0, "credits cannot be negative"],
      max: [6, "credits cannot be more than 6"],
      validate: {
        validator: Number.isInteger,
        message: "credits must be a whole number",
      },
    },
    instructor: {
      type: String,
      trim: true,
      maxlength: [80, "instructor must be at most 80 characters"],
      default: "TBA",
    },
    semester: {
      type: String,
      required: [true, "semester is required"],
      trim: true,
      match: [/^(Fall|Spring|Summer|Winter) [0-9]{4}$/, "semester must look like Fall 2026"],
    },
  },
  {
    timestamps: true,
    toJSON: {
      virtuals: true,
      versionKey: false,
      transform: (doc, ret) => {
        ret.id = ret._id.toString();
        delete ret._id;
        return ret;
      },
    },
  }
);

// Lookups the API actually makes: one course by code, and the list filters.
courseSchema.index({ semester: 1, code: 1 });
courseSchema.index({ instructor: 1 });

module.exports = mongoose.model("Course", courseSchema);
