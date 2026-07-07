# Corporate Readiness / Afferent Influence platform.
# Build:  docker build -t cr-platform .
# Run:    docker run -p 3000:3000 -v cr-data:/app/data -e SESSION_SECRET=$(openssl rand -hex 32) cr-platform
# The /app/data volume holds the SQLite database and uploaded assessment videos.

FROM node:24-alpine AS build
WORKDIR /app
COPY package.json package-lock.json ./
RUN npm ci
COPY . .
RUN npm run build

FROM node:24-alpine
WORKDIR /app
ENV NODE_ENV=production
COPY --from=build /app ./
EXPOSE 3000
VOLUME /app/data
CMD ["npm", "run", "start"]
