# Server Startup - Warning Fix

## Issue
The server shows a warning:
```
ERROR [PackageLoader] The "@fastify/static" package is missing. Please, make sure to install it to take advantage of FastifyAdapter.useStaticAssets().
```

## Solution

### Step 1: Install the missing package

The package has been added to `package.json`. Now install it:

```bash
cd apps/backend-api
pnpm install
```

Or from root:
```bash
pnpm install
```

### Step 2: Restart the server

Stop the current server (Ctrl+C) and restart:

```bash
pnpm dev
```

The warning should now be gone.

## Note

This warning is **harmless** - it only affects static file serving, which we're not using yet. The server will work fine without it, but it's good practice to install it to silence the warning.

## Verification

After restarting, you should see:
- ✅ No `@fastify/static` warning
- ✅ "Application is running" message
- ✅ All endpoints accessible

Test the endpoints:
- http://localhost:3000/api (API info)
- http://localhost:3000/api/health (Health check)
- http://localhost:3000/api/docs (Swagger docs)

