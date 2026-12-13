# CSE343 Lab 9 - Course Management API (Udemy style)

A Node.js + MongoDB backend for managing online courses: an Express server, Mongoose models on
MongoDB, route logic split with Express Router, full CRUD for courses, and interactive Swagger
(OpenAPI 3) documentation at `/api-docs`.

The Lab 8 mini-Twitter post routes are kept, now backed by MongoDB instead of in-memory arrays, so
the old front end still works.

## What the lab asks for

| Requirement | Where it is |
|---|---|
| Express server | `server.js`, `src/app.js` |
| Mongoose model on MongoDB | `src/models/Course.js`, `src/db.js` |
| Route logic split with Express Router | `src/routes/courseRoutes.js`, `src/routes/postRoutes.js` |
| CRUD for courses | `src/controllers/courseController.js` |
| All endpoints tested with sample data | `tests/api.test.js`, sample data in `src/seed.js` |
| API documentation | `src/openapi.js`, Swagger UI at `/api-docs` |

## Course fields

| Field | Type | Rules |
|---|---|---|
| `title` | string | required, 3-120 characters |
| `description` | string | required, 10-1000 characters |
| `instructor` | string | required, 2-80 characters |
| `price` | number | required, 0-10000 |
| `category` | string | required, one of: Web Development, Design, Marketing, Business, Data Science, Mobile Development |
| `enrolledStudents` | number | optional, defaults to `0`, cannot be negative |
| `id`, `createdAt`, `updatedAt` | | added automatically |

## Setup

```bash
npm install
cp .env.example .env     # then put your MongoDB connection string in .env
npm run seed             # insert the 8 sample courses
npm start                # http://localhost:3000
```

Open <http://localhost:3000/api-docs> for the Swagger UI, where every endpoint can be called from
the browser.

`.env` is ignored by git and must never be committed. Only `.env.example` with a placeholder goes in
the repo.

| Variable | Meaning |
|---|---|
| `MONGODB_URI` | MongoDB connection string, including the database name |
| `PORT` | Port the server listens on (default `3000`) |

### Run without a database server

`npm run start:memory` starts a temporary MongoDB inside the Node process (mongodb-memory-server),
seeds the sample courses and then starts the API on the same port. Everything is thrown away when
you stop it, so it is the safe way to demo the lab on a machine that has no MongoDB installed.

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Connects to MongoDB and starts the server |
| `npm run dev` | Same, restarting on file changes (`node --watch`) |
| `npm run start:memory` | Starts a temporary MongoDB, seeds it, then starts the server |
| `npm run seed` | Inserts the 8 sample courses, updating by title so it can be re-run |
| `npm test` | Runs every endpoint against a running server and prints a pass/fail table |

## API

Base URL `http://localhost:3000`. All bodies and responses are JSON. Full schemas, examples and
"Try it out" buttons are in the Swagger UI at `/api-docs`.

### Courses

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/courses` | none | `200` array of courses | |
| GET | `/courses/:id` | none | `200` one course | `400` bad id, `404` not found |
| POST | `/courses` | course fields | `201` the new course | `400` validation |
| PUT | `/courses/:id` | any of the fields | `200` the updated course | `400` empty body or validation, `404` not found |
| DELETE | `/courses/:id` | none | `204` no content | `400` bad id, `404` not found |

Filters on `GET /courses`, all optional and combinable:

```bash
curl 'localhost:3000/courses?category=Web%20Development'
curl 'localhost:3000/courses?instructor=Heba'
curl 'localhost:3000/courses?q=mongo'
```

`q` searches title, description and instructor, case-insensitive.

### Posts (from Lab 8)

| Method | Path | Body | Success |
|---|---|---|---|
| POST | `/posts` | `{ "name": "...", "content": "..." }` | `201` the new post |
| GET | `/posts` | none | `200` array of posts |
| GET | `/posts/:id` | none | `200` one post |
| PUT | `/posts/:id` | `{ "name"?, "content"? }` | `200` the updated post |
| DELETE | `/posts/:id` | none | `204` no content |
| POST | `/posts/:id/comments` | `{ "comment": "..." }` | `201` `{ comment }` |
| GET | `/posts/:id/comments` | none | `200` array of `{ comment }` |

### Health and docs

| Path | What it returns |
|---|---|
| `/` | API index with links to the docs, health check and resources |
| `/health` | `{ "status": "ok", "db": "connected" }` |
| `/api-docs` | Swagger UI |
| `/api-docs.json` | The raw OpenAPI 3 document |

## Project structure

```
server.js                     reads .env, connects to MongoDB, starts listening
src/app.js                    the Express app: JSON, CORS, Swagger, routers, 404, error handler
src/openapi.js                the OpenAPI 3 description Swagger UI renders
src/db.js                     connectDB / disconnectDB
src/models/Course.js          course schema, validation, indexes, id transform
src/models/Post.js            Lab 8 posts and their comments
src/routes/courseRoutes.js    /courses paths -> controller functions
src/routes/postRoutes.js      /posts paths -> controller functions
src/controllers/              the logic: query, validate, respond
src/middleware/               asyncHandler (promise -> next) and the error handler
src/seed.js                   sample data, upserted by title
scripts/start-memory.js       run everything against a temporary MongoDB
tests/api.test.js             end-to-end checks of every endpoint
```

## Error format

Every error is JSON with an `error` message, plus `details` when a field is at fault:

```json
{
  "error": "validation failed",
  "details": [{ "field": "price", "message": "price is required" }]
}
```

| Status | When |
|---|---|
| `400` | validation failed, malformed id, or an empty update body |
| `404` | no such course or post, or an unknown route |
| `500` | a bug on our side; the stack trace goes to the server log, not the response |

## Tests

Start the server in one terminal, then:

```bash
npm test
```

It calls all 37 cases (list, filter, search, create, validation, get, update, delete, not found,
malformed id, the OpenAPI document, plus the Lab 8 post routes), prints a table of expected versus
actual status codes, and exits non-zero if anything fails. It creates and deletes its own records,
so it can be re-run.
