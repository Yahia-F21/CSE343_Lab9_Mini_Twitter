# CSE343 Lab 9: Course Management API

An Udemy-style course API on Express and MongoDB, with Mongoose models, Express Router, full course CRUD, interactive Swagger docs at `/api-docs`, and an endpoint test suite that passes 38 of 38 cases.

![Calling the API from Swagger UI](demo.gif)

[Watch the demo video (mp4)](demo.mp4)

## Features

- Full course CRUD: list, read one, create, update and delete.
- Listing filters: `category`, `instructor` and `q` (searches title, description and instructor).
- Mongoose validation on every field, returned as readable 400 errors.
- The Lab 8 mini-Twitter routes are kept (posts and comments), now stored in MongoDB instead of memory.
- Interactive OpenAPI 3 docs at `/api-docs`, with a "Try it out" button on every endpoint, and the raw spec at `/api-docs.json`.
- Seed script with 8 sample courses.
- `npm test` runs 38 endpoint checks against a live server and prints a pass/fail table.
- `/health` reports the server and database state.

## Stack

- Node 22, Express 4
- Mongoose 8 on MongoDB
- swagger-ui-express for the docs, dotenv for configuration
- Tests: a plain Node script (`tests/api.test.js`) that calls the running API with `fetch`
- `mongodb-memory-server` for running the API without installing MongoDB

## Run it

### With your own MongoDB

```bash
npm install
cp .env.example .env     # then set MONGODB_URI to your connection string
npm run seed             # insert the 8 sample courses
npm start                # http://localhost:3000
```

### Without a MongoDB server

```bash
npm install
npm run start:memory     # temporary in-process MongoDB, seeded, then the API on port 3000
```

Everything in the in-memory database is thrown away when the process stops, which is the quickest way to demo the lab.

### Run the endpoint tests

With the server already running:

```bash
npm test
```

The suite prints one line per case, then a summary. Last run: `38 cases, 38 passed, 0 failed.`

### Configuration

| Variable | Meaning |
|---|---|
| `MONGODB_URI` | MongoDB connection string, including the database name |
| `PORT` | Port the server listens on (default `3000`) |

`.env` is gitignored. Only `.env.example` with placeholders goes in the repo.

## API summary

Base URL `http://localhost:3000`. Full schemas, examples and "Try it out" buttons are in the Swagger UI at `/api-docs`.

| Method | Path | What it does | Success |
|---|---|---|---|
| GET | `/courses` | List courses, with `category`, `instructor` and `q` filters | 200 |
| POST | `/courses` | Create a course | 201 |
| GET | `/courses/:id` | Read one course | 200 |
| PUT | `/courses/:id` | Update a course | 200 |
| DELETE | `/courses/:id` | Delete a course | 204 |
| GET | `/posts` | List posts (Lab 8) | 200 |
| POST | `/posts` | Create a post | 201 |
| GET | `/posts/:id` | Read one post | 200 |
| PUT | `/posts/:id` | Update a post | 200 |
| DELETE | `/posts/:id` | Delete a post | 204 |
| GET | `/posts/:id/comments` | List a post's comments | 200 |
| POST | `/posts/:id/comments` | Add a comment | 201 |
| GET | `/health` | Server and database state | 200 |
| GET | `/api-docs` | Swagger UI | 200 |

Course fields: `title` (3-120 characters), `description` (10-1000), `instructor` (2-80), `price` (0-10000), `category` (one of Web Development, Design, Marketing, Business, Data Science, Mobile Development), `enrolledStudents` (default 0, not negative). Every course also gets `id`, `createdAt` and `updatedAt`.

```bash
# create a course
curl -X POST http://localhost:3000/courses \
  -H 'Content-Type: application/json' \
  -d '{"title":"Docker for Node.js","description":"Containerise an Express API, from the Dockerfile to Compose.","instructor":"Yahia Hash","price":49.99,"category":"Web Development","enrolledStudents":12}'
```

## Screenshots

![Swagger UI with the courses endpoints](screenshot-swagger.png)

![GET /courses executed from the docs](screenshot-get-courses.png)

![POST /courses returns 201 with the new course](screenshot-create-course.png)

## Lab 10: Docker, Compose and CI

The Lab 10 work lives on the `lab10-docker-ci` branch. It containerises this API and adds a pipeline, without changing the course routes:

| File | What it does |
|---|---|
| `Dockerfile` | Two-stage build on `node:22-alpine`: production dependencies installed with `npm ci --omit=dev` in one stage, then only the app and those dependencies copied into the runtime image. Runs as the non-root `node` user and exposes port 5000. |
| `compose.yaml` | The API plus its own `mongo:7` container, a healthcheck on MongoDB, a named volume for the data, and the API published on `http://localhost:5000`. The API reaches the database at the hostname `mongo`. |
| `.github/workflows/ci.yml` | On every push to `main` and every pull request: Node 22, `npm ci`, `npm test` (jest + supertest health test), then a `docker build` check. |
| `tests/health.test.js` | Jest test for the new liveness endpoint. |

That branch also renames the connection variable to `MONGO_URI`, moves the default port to `5000`, adds `/api/health` for container and platform probes, and shuts down cleanly on `SIGTERM`.

```bash
git checkout lab10-docker-ci

# build and run the image on its own
docker build -t cse343-lab10-api .
docker run -p 5000:5000 -e MONGO_URI="mongodb://host.docker.internal:27017/cse343_lab10" cse343-lab10-api

# or the whole stack (API + MongoDB)
docker compose up --build     # http://localhost:5000/api-docs
```
