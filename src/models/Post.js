const mongoose = require("mongoose");

// The mini-Twitter posts from Lab 8. Same shape the React front end expects
// ({ name, content, comments }), but stored in MongoDB instead of arrays.
const commentSchema = new mongoose.Schema(
  {
    comment: {
      type: String,
      required: [true, "comment is required"],
      trim: true,
      maxlength: [500, "comment must be at most 500 characters"],
    },
  },
  { timestamps: true, _id: false }
);

const postSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "name is required"],
      trim: true,
      maxlength: [80, "name must be at most 80 characters"],
    },
    content: {
      type: String,
      required: [true, "content is required"],
      trim: true,
      maxlength: [500, "content must be at most 500 characters"],
    },
    comments: { type: [commentSchema], default: [] },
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

module.exports = mongoose.model("Post", postSchema);
