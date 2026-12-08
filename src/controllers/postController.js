const mongoose = require("mongoose");
const Post = require("../models/Post");
const asyncHandler = require("../middleware/asyncHandler");

// The mini-Twitter endpoints from Lab 8. Same requests and responses,
// except the data now lives in MongoDB and ids are ObjectIds.

const findPostOr404 = async (id, res) => {
  if (!mongoose.isValidObjectId(id)) {
    res.status(400).json({ error: "invalid post id" });
    return null;
  }
  const post = await Post.findById(id);
  if (!post) {
    res.status(404).json({ error: "post not found" });
    return null;
  }
  return post;
};

// POST /posts
const createPost = asyncHandler(async (req, res) => {
  const { name, content } = req.body || {};
  if (!name || !content) {
    return res.status(400).json({ error: "name and content are required" });
  }

  const post = await Post.create({ name, content });
  console.log(`Added post ${post.id}`);
  res.status(201).json(post);
});

// GET /posts
const listPosts = asyncHandler(async (req, res) => {
  const posts = await Post.find().sort({ createdAt: 1 });
  res.json(posts);
});

// GET /posts/:id
const getPost = asyncHandler(async (req, res) => {
  const post = await findPostOr404(req.params.id, res);
  if (post) res.json(post);
});

// PUT /posts/:id
const updatePost = asyncHandler(async (req, res) => {
  const post = await findPostOr404(req.params.id, res);
  if (!post) return;

  const { name, content } = req.body || {};
  if (name === undefined && content === undefined) {
    return res.status(400).json({ error: "send name and/or content" });
  }

  if (name !== undefined) post.name = name;
  if (content !== undefined) post.content = content;
  await post.save();

  console.log(`Updated post ${post.id}`);
  res.json(post);
});

// DELETE /posts/:id - its comments go with it, they live inside the post
const deletePost = asyncHandler(async (req, res) => {
  const post = await findPostOr404(req.params.id, res);
  if (!post) return;

  await post.deleteOne();
  console.log(`Deleted post ${post.id}`);
  res.status(204).end();
});

// POST /posts/:id/comments
const addComment = asyncHandler(async (req, res) => {
  const post = await findPostOr404(req.params.id, res);
  if (!post) return;

  const { comment } = req.body || {};
  if (!comment) return res.status(400).json({ error: "comment is required" });

  post.comments.push({ comment });
  await post.save();

  console.log(`Added comment to post ${post.id}`);
  res.status(201).json({ comment });
});

// GET /posts/:id/comments
const listComments = asyncHandler(async (req, res) => {
  const post = await findPostOr404(req.params.id, res);
  if (!post) return;

  res.json(post.comments.map((c) => ({ comment: c.comment })));
});

module.exports = { createPost, listPosts, getPost, updatePost, deletePost, addComment, listComments };
