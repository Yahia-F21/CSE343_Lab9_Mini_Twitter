const express = require("express");
const {
  createPost,
  listPosts,
  getPost,
  updatePost,
  deletePost,
  addComment,
  listComments,
} = require("../controllers/postController");

// The Lab 8 mini-Twitter resource, mounted at /posts.
const router = express.Router();

router.route("/").post(createPost).get(listPosts);

router.route("/:id").get(getPost).put(updatePost).delete(deletePost);

router.route("/:id/comments").post(addComment).get(listComments);

module.exports = router;
