// The OpenAPI 3 description of this API. Swagger UI reads it and renders the
// interactive documentation at /api-docs. Keeping it in one plain object means
// it is easy to read and easy to diff when a route changes.

const courseSchema = {
  type: "object",
  required: ["title", "description", "instructor", "price", "category"],
  properties: {
    id: { type: "string", example: "6753a1f2c9e77c0012ab34cd", readOnly: true },
    title: { type: "string", minLength: 3, maxLength: 120, example: "Complete Node.js Bootcamp" },
    description: {
      type: "string",
      minLength: 10,
      maxLength: 1000,
      example: "Build REST APIs with Express and store the data in MongoDB with Mongoose.",
    },
    instructor: { type: "string", minLength: 2, maxLength: 80, example: "Ahmed Hassan" },
    price: { type: "number", minimum: 0, maximum: 10000, example: 49.99 },
    category: {
      type: "string",
      enum: [
        "Web Development",
        "Design",
        "Marketing",
        "Business",
        "Data Science",
        "Mobile Development",
      ],
      example: "Web Development",
    },
    enrolledStudents: { type: "integer", minimum: 0, default: 0, example: 0 },
    createdAt: { type: "string", format: "date-time", readOnly: true },
    updatedAt: { type: "string", format: "date-time", readOnly: true },
  },
};

const courseInput = {
  type: "object",
  required: ["title", "description", "instructor", "price", "category"],
  properties: {
    title: courseSchema.properties.title,
    description: courseSchema.properties.description,
    instructor: courseSchema.properties.instructor,
    price: courseSchema.properties.price,
    category: courseSchema.properties.category,
    enrolledStudents: courseSchema.properties.enrolledStudents,
  },
  example: {
    title: "Complete Node.js Bootcamp",
    description: "Build REST APIs with Express and store the data in MongoDB with Mongoose.",
    instructor: "Ahmed Hassan",
    price: 49.99,
    category: "Web Development",
    enrolledStudents: 0,
  },
};

const errorSchema = {
  type: "object",
  properties: {
    error: { type: "string", example: "validation failed" },
    details: {
      type: "array",
      items: {
        type: "object",
        properties: {
          field: { type: "string", example: "price" },
          message: { type: "string", example: "price is required" },
        },
      },
    },
  },
};

const idParameter = {
  name: "id",
  in: "path",
  required: true,
  description: "The course id returned by MongoDB (_id).",
  schema: { type: "string", example: "6753a1f2c9e77c0012ab34cd" },
};

const postSchema = {
  type: "object",
  required: ["name", "content"],
  properties: {
    id: { type: "string", readOnly: true },
    name: { type: "string", example: "Yahia" },
    content: { type: "string", example: "First post from Lab 8, now stored in MongoDB." },
    comments: {
      type: "array",
      items: { type: "object", properties: { comment: { type: "string" } } },
    },
    createdAt: { type: "string", format: "date-time", readOnly: true },
    updatedAt: { type: "string", format: "date-time", readOnly: true },
  },
};

const openapi = {
  openapi: "3.0.3",
  info: {
    title: "CSE343 Lab 9 - Course Management API",
    version: "1.0.0",
    description:
      "Udemy-style course management backend: Express server, Mongoose models on MongoDB, " +
      "routes split with Express Router, and full CRUD for courses. The Lab 8 mini-Twitter " +
      "post routes are kept so the old front end still works.",
  },
  servers: [{ url: "/", description: "This server" }],
  tags: [
    { name: "Courses", description: "Create, read, update and delete courses" },
    { name: "Posts", description: "Lab 8 mini-Twitter posts, now stored in MongoDB" },
    { name: "Health", description: "Server and database status" },
  ],
  paths: {
    "/health": {
      get: {
        tags: ["Health"],
        summary: "Server and database status",
        responses: {
          200: {
            description: "The server is up; db shows the Mongoose connection state",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string", example: "ok" },
                    db: { type: "string", example: "connected" },
                  },
                },
              },
            },
          },
        },
      },
    },
    "/courses": {
      get: {
        tags: ["Courses"],
        summary: "List courses",
        description: "Returns every course, newest first. All filters are optional and can be combined.",
        parameters: [
          {
            name: "category",
            in: "query",
            schema: { type: "string", enum: courseSchema.properties.category.enum },
            description: "Exact category, for example Web Development",
          },
          {
            name: "instructor",
            in: "query",
            schema: { type: "string" },
            description: "Part of the instructor name, case-insensitive",
          },
          {
            name: "q",
            in: "query",
            schema: { type: "string" },
            description: "Searches title, description and instructor, case-insensitive",
          },
        ],
        responses: {
          200: {
            description: "Array of courses",
            content: {
              "application/json": { schema: { type: "array", items: courseSchema } },
            },
          },
        },
      },
      post: {
        tags: ["Courses"],
        summary: "Create a course",
        requestBody: {
          required: true,
          content: { "application/json": { schema: courseInput } },
        },
        responses: {
          201: {
            description: "The created course",
            content: { "application/json": { schema: courseSchema } },
          },
          400: {
            description: "Validation failed",
            content: { "application/json": { schema: errorSchema } },
          },
        },
      },
    },
    "/courses/{id}": {
      get: {
        tags: ["Courses"],
        summary: "Get one course",
        parameters: [idParameter],
        responses: {
          200: { description: "The course", content: { "application/json": { schema: courseSchema } } },
          400: { description: "Malformed id", content: { "application/json": { schema: errorSchema } } },
          404: { description: "No such course", content: { "application/json": { schema: errorSchema } } },
        },
      },
      put: {
        tags: ["Courses"],
        summary: "Update a course",
        description: "Send only the fields you want to change. Validators run on the new values.",
        parameters: [idParameter],
        requestBody: {
          required: true,
          content: { "application/json": { schema: courseInput } },
        },
        responses: {
          200: { description: "The updated course", content: { "application/json": { schema: courseSchema } } },
          400: { description: "Empty body or validation failed", content: { "application/json": { schema: errorSchema } } },
          404: { description: "No such course", content: { "application/json": { schema: errorSchema } } },
        },
      },
      delete: {
        tags: ["Courses"],
        summary: "Delete a course",
        parameters: [idParameter],
        responses: {
          204: { description: "Deleted, no content returned" },
          400: { description: "Malformed id", content: { "application/json": { schema: errorSchema } } },
          404: { description: "No such course", content: { "application/json": { schema: errorSchema } } },
        },
      },
    },
    "/posts": {
      get: {
        tags: ["Posts"],
        summary: "List posts (Lab 8)",
        responses: {
          200: {
            description: "Array of posts",
            content: { "application/json": { schema: { type: "array", items: postSchema } } },
          },
        },
      },
      post: {
        tags: ["Posts"],
        summary: "Create a post (Lab 8)",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["name", "content"],
                properties: { name: { type: "string" }, content: { type: "string" } },
                example: { name: "Yahia", content: "Lab 9 stores this post in MongoDB." },
              },
            },
          },
        },
        responses: {
          201: { description: "The created post", content: { "application/json": { schema: postSchema } } },
          400: { description: "Missing field", content: { "application/json": { schema: errorSchema } } },
        },
      },
    },
    "/posts/{id}": {
      get: {
        tags: ["Posts"],
        summary: "Get one post (Lab 8)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: {
          200: { description: "The post", content: { "application/json": { schema: postSchema } } },
          404: { description: "No such post", content: { "application/json": { schema: errorSchema } } },
        },
      },
      put: {
        tags: ["Posts"],
        summary: "Update a post (Lab 8)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "The updated post" } },
      },
      delete: {
        tags: ["Posts"],
        summary: "Delete a post (Lab 8)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 204: { description: "Deleted" } },
      },
    },
    "/posts/{id}/comments": {
      get: {
        tags: ["Posts"],
        summary: "List a post's comments (Lab 8)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 200: { description: "Array of { comment }" } },
      },
      post: {
        tags: ["Posts"],
        summary: "Add a comment (Lab 8)",
        parameters: [{ name: "id", in: "path", required: true, schema: { type: "string" } }],
        responses: { 201: { description: "The new comment" } },
      },
    },
  },
};

module.exports = openapi;
