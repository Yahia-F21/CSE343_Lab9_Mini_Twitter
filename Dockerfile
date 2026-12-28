# Production image for the CSE343 course API.
# Built in two stages so the final image carries only production dependencies.
ARG NODE_VERSION=22-alpine

# ---- Stage 1: install production dependencies -----------------------------
FROM node:${NODE_VERSION} AS deps
WORKDIR /usr/src/app
# Copy only the manifests first: this layer is cached until the lockfile changes.
COPY package.json package-lock.json ./
RUN npm ci --omit=dev

# ---- Stage 2: runtime ------------------------------------------------------
FROM node:${NODE_VERSION} AS runtime
# NODE_ENV=production turns on Express' production behaviour and skips dev deps.
ENV NODE_ENV=production
WORKDIR /usr/src/app

# Dependencies from the build stage, then the application code.
COPY --from=deps /usr/src/app/node_modules ./node_modules
COPY . .

# Run as the unprivileged "node" user that the base image already ships.
USER node

# Documents the port the app listens on (published with -p or by the platform).
EXPOSE 5000

# Start the server. PORT and MONGO_URI come from the environment at run time.
CMD ["node", "server.js"]
