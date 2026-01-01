# Phase 1.3 - Your Action Items

## ✅ What's Been Done

Phase 1.3 (Database Setup) is complete! The following has been implemented:

- ✅ MongoDB connection with Mongoose
- ✅ Cassandra connection with custom provider
- ✅ User, Task, and Tenant schemas (MongoDB)
- ✅ Telemetry and audit_logs tables (Cassandra)
- ✅ Database health checks
- ✅ Cassandra service for query execution

## 📋 What You Need to Do

### Step 1: Install New Dependencies ⚠️ REQUIRED

The following packages have been added to `package.json`:
- `@nestjs/mongoose`
- `mongoose`
- `cassandra-driver`

**Install them:**

```bash
cd apps/backend-api
pnpm install
```

Or from root:
```bash
pnpm install
```

### Step 2: Update Environment Variables ⚠️ REQUIRED

Add these to your `apps/backend-api/.env` file:

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/fieldops

# Cassandra
CASSANDRA_HOSTS=localhost
CASSANDRA_DC=datacenter1
CASSANDRA_KEYSPACE=fieldops
CASSANDRA_PORT=9042
```

### Step 3: Start Database Services (For Testing) 🧪

**Option A: Using Docker Compose (Recommended)**

We'll create a `docker-compose.yml` in Phase 1.7, but for now you can run:

```bash
# Start MongoDB
docker run -d -p 27017:27017 --name fieldops-mongo mongo:7

# Start Cassandra
docker run -d -p 9042:9042 --name fieldops-cassandra cassandra:4
```

**Option B: Install Locally**

- MongoDB: Download from https://www.mongodb.com/try/download/community
- Cassandra: Download from https://cassandra.apache.org/download/

### Step 4: Test the Setup ✅

1. **Start the backend:**
   ```bash
   cd apps/backend-api
   pnpm dev
   ```

2. **Check health endpoint:**
   ```bash
   # Should show database status
   curl http://localhost:3000/api/health
   ```

   Expected response:
   ```json
   {
     "status": "ok",
     "databases": {
       "mongodb": "connected",
       "cassandra": "connected"
     }
   }
   ```

3. **If databases aren't running**, you'll see:
   ```json
   {
     "status": "degraded",
     "databases": {
       "mongodb": "disconnected",
       "cassandra": "disconnected"
     }
   }
   ```

## 🎯 Quick Checklist

- [ ] Run `pnpm install` to install new dependencies
- [ ] Add database environment variables to `.env`
- [ ] Start MongoDB (Docker or local)
- [ ] Start Cassandra (Docker or local)
- [ ] Restart backend server
- [ ] Test `/api/health` endpoint
- [ ] Verify both databases show as "connected"

## 📝 Notes

### MongoDB
- Default connection: `mongodb://localhost:27017/fieldops`
- Database will be created automatically on first connection
- Collections will be created when first document is inserted

### Cassandra
- Default connection: `localhost:9042`
- Keyspace `fieldops` will be created automatically
- Tables (`telemetry`, `audit_logs`) will be created automatically
- Uses SimpleStrategy with replication_factor=1 (for development)

### If You See Connection Errors

1. **MongoDB not connecting:**
   - Check if MongoDB is running: `docker ps` or check service
   - Verify port 27017 is not blocked
   - Check connection string in `.env`

2. **Cassandra not connecting:**
   - Check if Cassandra is running: `docker ps` or check service
   - Wait 30-60 seconds after starting Cassandra (it takes time to initialize)
   - Verify port 9042 is not blocked
   - Check connection settings in `.env`

## 🚀 What's Next?

After completing the above steps, we'll proceed to:
- **Phase 1.4**: Implement Auth module (JWT, registration, login)
- **Phase 1.5**: Implement Users and Tasks CRUD operations

The database schemas are ready to be used by these modules!

