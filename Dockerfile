# Multi-stage Dockerfile for Railway / Container Deployment

# Stage 1: Build client and prepare backend
FROM node:18-alpine AS builder

WORKDIR /app

# Copy root and package configuration
COPY package.json ./
COPY server/package*.json ./server/
COPY client/package*.json ./client/

# Install dependencies
RUN npm --prefix server install
RUN npm --prefix client install

# Copy source files
COPY server ./server
COPY client ./client

# Generate Prisma Client & Build Client
RUN npm --prefix server run prisma:generate
RUN npm --prefix client run build

# Stage 2: Production image
FROM node:18-alpine AS runner

WORKDIR /app

ENV NODE_ENV=production
ENV PORT=5000

# Copy built app and dependencies
COPY --from=builder /app/package.json ./
COPY --from=builder /app/server ./server
COPY --from=builder /app/client/dist ./client/dist

# Expose Railway default PORT
EXPOSE 5000

# Push DB schema, seed if empty, and start Express server
CMD ["sh", "-c", "cd server && npx prisma db push && node prisma/seed.js && node src/index.js"]
