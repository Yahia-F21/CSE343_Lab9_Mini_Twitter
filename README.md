# Mini Twitter Backend (CSE343 Lab 9)

The Lab 8 Express server, moved onto MongoDB. Posts from Lab 8 still work, and there is a new **Courses** resource with full CRUD to practise Mongoose models, validation, indexes and Express routers.

## What changed from Lab 8

| Lab 8 | Lab 9 |
|---|---|
| One `server.js` with every route in it | `server.js` starts the app, `src/app.js` builds it, one router per resource in `src/routes` |
| Data in plain JavaScript arrays, lost on restart | Data in MongoDB through Mongoose models, so it survives restarts |
| No validation | Schema validation (required, type, length, range, pattern) and one error handler that turns it into a 400 |
| Posts only | Posts **and** Courses with full CRUD, filtering and search |

The mini-Twitter endpoints keep their Lab 8 paths, request bodies and response shapes, so the React front end still works. The only visible difference is that ids are MongoDB ObjectIds instead of `1, 2, 3`.

## Setup

```bash
npm install
cp .env.example .env     # then put your real connection string in .env
npm run seed             # insert the sample courses
npm start                # http://localhost:3000
```

`.env` is ignored by git and must never be committed. Only `.env.example` with a placeholder goes in the repo.

| Variable | Meaning |
|---|---|
| `MONGODB_URI` | MongoDB connection string, including the database name |
| `PORT` | Port the server listens on (default `3000`) |

## Scripts

| Command | What it does |
|---|---|
| `npm start` | Connects to MongoDB and starts the server |
| `npm run dev` | Same, restarting on file changes (`node --watch`) |
| `npm run seed` | Inserts the 8 sample courses, updating by `code` so it can be re-run |
| `npm test` | Runs every endpoint against a running server and prints a pass/fail table |

## Project structure

```
server.js                    reads .env, connects to MongoDB, starts listening
src/app.js                   the Express app: JSON, CORS, routers, 404, error handler
src/db.js                    connectDB / disconnectDB
src/models/Course.js         course schema, validation, indexes, id transform
src/models/Post.js           Lab 8 posts and their comments
src/routes/courseRoutes.js   /courses paths -> controller functions
src/routes/postRoutes.js     /posts paths -> controller functions
src/controllers/             the logic: query, validate, respond
src/middleware/              asyncHandler (promise -> next) and the error handler
src/seed.js                  sample data
tests/api.test.js            end-to-end checks of every endpoint
```

## API

Base URL `http://localhost:3000`. All bodies and responses are JSON.

### Courses

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| GET | `/courses` | none | `200` array of courses | |
| GET | `/courses/:id` | none | `200` one course | `400` bad id format, `404` not found |
| POST | `/courses` | course fields | `201` the new course | `400` validation, `409` code already exists |
| PUT | `/courses/:id` | any of the fields | `200` the updated course | `400` empty body or validation, `404` not found |
| DELETE | `/courses/:id` | none | `204` no content | `400` bad id format, `404` not found |

Course fields:

| Field | Type | Rules |
|---|---|---|
| `code` | string | required, unique, uppercased, looks like `CSE343` |
| `title` | string | required, 3-120 characters |
| `description` | string | optional, up to 1000 characters |
| `credits` | number | required, whole number from 0 to 6 |
| `instructor` | string | optional, defaults to `TBA` |
| `semester` | string | required, looks like `Fall 2026` |
| `createdAt`, `updatedAt` | dates | set automatically |
| `id` | string | the MongoDB `_id` as a plain string |

Filters on `GET /courses`:

```bash
curl 'localhost:3000/courses?semester=Fall%202026'
curl 'localhost:3000/courses?instructor=Hamdy'
curl 'localhost:3000/courses?q=testing'
curl 'localhost:3000/courses?instructor=Hamdy&semester=Fall%202026'
```

`q` searches code, title, description and instructor, case-insensitive.

### Posts (from Lab 8)

| Method | Path | Body | Success | Errors |
|---|---|---|---|---|
| POST | `/posts` | `{ "name": "...", "content": "..." }` | `201` the new post | `400` missing field |
| GET | `/posts` | none | `200` array of posts | |
| GET | `/posts/:id` | none | `200` one post | `400` bad id format, `404` not found |
| PUT | `/posts/:id` | `{ "name"?, "content"? }` | `200` the updated post | `400` empty body, `404` not found |
| DELETE | `/posts/:id` | none | `204` no content (its comments go too) | `404` not found |
| POST | `/posts/:id/comments` | `{ "comment": "..." }` | `201` `{ comment }` | `400` missing comment, `404` post not found |
| GET | `/posts/:id/comments` | none | `200` array of `{ comment }` | `404` post not found |

### Health

`GET /health` returns `200` `{ "status": "ok", "db": "connected" }`. It is the quickest way to check that the server and the database are both up.

## Error format

Every error is JSON with an `error` message, plus `details` when a field is at fault:

```json
{
  "error": "validation failed",
  "details": [{ "field": "credits", "message": "credits is required" }]
}
```

| Status | When |
|---|---|
| `400` | validation failed, malformed id, or an empty update body |
| `404` | no such course or post, or an unknown route |
| `409` | a course `code` that already exists (unique index) |
| `500` | a bug on our side; the stack trace goes to the server log, not the response |

## Tests

Start the server in one terminal, then:

```bash
npm test
```

It calls all 28 cases (list, filter, search, create, duplicate, validation, get, update, delete, not found, malformed id, plus the Lab 8 post routes), prints a table of expected versus actual status codes, and exits non-zero if anything fails. It creates and deletes its own records (`CSE901`), so it can be re-run.
