# Quick Start Guide

## Prerequisites

- Node.js 20+ and pnpm 8+
- Docker and Docker Compose
- Git
- (Optional) Kubernetes cluster for deployment

## Initial Setup

### 1. Clone and Install

```bash
cd field-ops-platform
pnpm install
```

### 2. Environment Variables

Create `.env` files for each app:

**Backend** (`apps/backend-api/.env`):
```env
# Server
PORT=3000
NODE_ENV=development

# MongoDB
MONGODB_URI=mongodb://localhost:27017/fieldops

# Cassandra
CASSANDRA_HOSTS=localhost
CASSANDRA_DC=datacenter1
CASSANDRA_KEYSPACE=fieldops

# Redis
REDIS_HOST=localhost
REDIS_PORT=6379

# JWT
JWT_SECRET=your-secret-key-change-in-production
JWT_EXPIRES_IN=1h
JWT_REFRESH_SECRET=your-refresh-secret
JWT_REFRESH_EXPIRES_IN=7d

# File Storage (S3 or local)
STORAGE_TYPE=local
STORAGE_PATH=./uploads
# OR for S3:
# STORAGE_TYPE=s3
# AWS_REGION=us-east-1
# AWS_BUCKET=fieldops-uploads
```

**Web** (`apps/web/.env`):
```env
VITE_API_URL=http://localhost:3000/api
```

### 3. Start Dependencies

```bash
# Start MongoDB, Cassandra, Redis
docker-compose up -d

# Wait for services to be ready
docker-compose ps
```

### 4. Initialize Databases

```bash
# MongoDB will auto-create on first connection

# For Cassandra, create keyspace (run in Cassandra container)
docker exec -it fieldops-cassandra cqlsh
# Then run:
# CREATE KEYSPACE fieldops WITH REPLICATION = {'class': 'SimpleStrategy', 'replication_factor': 1};
# USE fieldops;
# CREATE TABLE telemetry (...);
```

### 5. Start Development Servers

**Terminal 1 - Backend:**
```bash
cd apps/backend-api
pnpm dev
```

**Terminal 2 - Web:**
```bash
cd apps/web
pnpm start
```

**Terminal 3 - Mobile (if needed):**
```bash
cd apps/mobile
pnpm start
```

## Common Commands

### Backend

```bash
# Development
pnpm dev

# Build
pnpm build

# Test
pnpm test
pnpm test:watch
pnpm test:e2e

# Lint
pnpm lint
pnpm lint:fix
```

### Web

```bash
# Development
pnpm start

# Build
pnpm build

# Test
pnpm test
```

### Mobile

```bash
# iOS
pnpm ios

# Android
pnpm android

# Both
pnpm start
```

## Testing the API

### Register a User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123",
    "name": "Admin User"
  }'
```

### Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "password123"
  }'
```

### Create a Task (with token)

```bash
TOKEN="your-jwt-token-here"

curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "title": "Inspect Site A",
    "description": "Perform safety inspection",
    "priority": "high"
  }'
```

## Docker Commands

```bash
# Build backend image
docker build -t fieldops-backend:latest -f apps/backend-api/Dockerfile .

# Run backend container
docker run -p 3000:3000 --env-file apps/backend-api/.env fieldops-backend:latest

# View logs
docker-compose logs -f backend

# Stop all services
docker-compose down
```

## Troubleshooting

### MongoDB Connection Issues
- Check if MongoDB is running: `docker-compose ps`
- Check connection string in `.env`
- Verify MongoDB logs: `docker-compose logs mongodb`

### Cassandra Connection Issues
- Wait for Cassandra to fully start (can take 1-2 minutes)
- Check logs: `docker-compose logs cassandra`
- Verify keyspace exists: `docker exec -it fieldops-cassandra cqlsh -e "DESCRIBE KEYSPACES"`

### Port Already in Use
- Change port in `.env` file
- Or kill process using port: `lsof -ti:3000 | xargs kill` (macOS/Linux)

### Module Not Found Errors
- Run `pnpm install` in root
- Clear node_modules and reinstall: `rm -rf node_modules && pnpm install`

## Next Steps

1. ✅ Complete Phase 1 setup
2. Create your first user
3. Create a task
4. Test real-time updates (WebSocket)
5. Set up CI/CD pipeline
6. Deploy to Kubernetes

See `PROJECT_PLAN.md` for detailed roadmap.

