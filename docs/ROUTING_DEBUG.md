# Routing Debug Guide

## Issue
Server starts successfully and logs show routes are mapped, but accessing endpoints returns 404.

## Routes That Should Work

Based on the server logs, these routes are mapped:
- `GET /api` - App info
- `GET /api/health` - Health check
- `GET /api/health/ready` - Readiness probe
- `GET /api/health/live` - Liveness probe
- `GET /api/docs` - Swagger documentation

## Testing

### In Browser
Try these URLs:
- http://localhost:3000/api
- http://localhost:3000/api/health
- http://localhost:3000/api/docs

### Using PowerShell
```powershell
# Test API endpoint
Invoke-RestMethod -Uri http://localhost:3000/api -Method Get

# Test health endpoint
Invoke-RestMethod -Uri http://localhost:3000/api/health -Method Get

# Test Swagger
Start-Process http://localhost:3000/api/docs
```

### Using curl (if available)
```bash
curl http://localhost:3000/api
curl http://localhost:3000/api/health
```

## Common Issues

### 1. Accessing Root Path
**Problem**: Trying to access `http://localhost:3000/` (without `/api`)
**Solution**: All routes are under `/api` prefix. Use `http://localhost:3000/api`

### 2. Fastify Route Registration
**Problem**: Routes might not be fully registered when server starts
**Solution**: Wait a few seconds after server starts, then try again

### 3. IPv6 vs IPv4
**Problem**: Server listening on `0.0.0.0` but client using IPv6
**Solution**: Try `http://127.0.0.1:3000/api` instead of `localhost`

### 4. Browser Cache
**Problem**: Browser cached 404 response
**Solution**: Hard refresh (Ctrl+F5) or use incognito mode

## Debug Steps

1. **Verify server is running**:
   ```powershell
   netstat -ano | findstr :3000
   ```

2. **Check server logs**:
   Look for "Mapped {/api, GET} route" messages

3. **Test with different client**:
   Try PowerShell, browser, and curl

4. **Check firewall**:
   Make sure port 3000 isn't blocked

5. **Try different host**:
   Use `127.0.0.1` instead of `localhost`

## Expected Responses

### `/api`
```json
{
  "name": "Field Ops Platform API",
  "version": "0.1.0",
  "description": "Real-time Collaborative Field Operations Platform",
  "status": "running"
}
```

### `/api/health`
```json
{
  "status": "ok",
  "timestamp": "2025-12-30T...",
  "uptime": 123.45,
  "environment": "development"
}
```

