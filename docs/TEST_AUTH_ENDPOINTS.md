# Testing Auth Endpoints - Phase 1.4

## Prerequisites

1. Make sure the backend server is running:
   ```bash
   cd apps/backend-api
   pnpm dev
   ```

2. Server should be accessible at: http://localhost:3000

## Test Commands

### Option 1: Using PowerShell (Windows)

#### 1. Register a New User

```powershell
$body = @{
    email = "test@example.com"
    name = "Test User"
    password = "TestPass123!"
    tenantId = "test-tenant-1"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/register" -Method Post -Body $body -ContentType "application/json"
$response | ConvertTo-Json
```

**Save the tokens:**
```powershell
$accessToken = $response.accessToken
$refreshToken = $response.refreshToken
Write-Host "Access Token: $accessToken"
Write-Host "Refresh Token: $refreshToken"
```

#### 2. Login

```powershell
$body = @{
    email = "test@example.com"
    password = "TestPass123!"
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method Post -Body $body -ContentType "application/json"
$response | ConvertTo-Json
```

**Save the tokens:**
```powershell
$accessToken = $response.accessToken
$refreshToken = $response.refreshToken
```

#### 3. Refresh Token

```powershell
$body = @{
    refreshToken = $refreshToken
} | ConvertTo-Json

$response = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/refresh" -Method Post -Body $body -ContentType "application/json"
$response | ConvertTo-Json
```

**Update tokens:**
```powershell
$accessToken = $response.accessToken
$refreshToken = $response.refreshToken
```

#### 4. Logout (Protected Route)

```powershell
$headers = @{
    Authorization = "Bearer $accessToken"
}

$response = Invoke-RestMethod -Uri "http://localhost:3000/api/auth/logout" -Method Post -Headers $headers
$response | ConvertTo-Json
```

---

### Option 2: Using curl (If Available)

#### 1. Register a New User

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "name": "Test User",
    "password": "TestPass123!",
    "tenantId": "test-tenant-1"
  }'
```

#### 2. Login

```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "TestPass123!"
  }'
```

#### 3. Refresh Token (Replace YOUR_REFRESH_TOKEN)

```bash
curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{
    "refreshToken": "YOUR_REFRESH_TOKEN"
  }'
```

#### 4. Logout (Replace YOUR_ACCESS_TOKEN)

```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

---

### Option 3: Using Swagger UI (Recommended)

1. **Open Swagger UI:**
   - Navigate to: http://localhost:3000/api/docs

2. **Test Register:**
   - Find `POST /api/auth/register`
   - Click "Try it out"
   - Fill in the request body:
     ```json
     {
       "email": "test@example.com",
       "name": "Test User",
       "password": "TestPass123!",
       "tenantId": "test-tenant-1"
     }
     ```
   - Click "Execute"
   - Copy the `accessToken` and `refreshToken` from the response

3. **Test Login:**
   - Find `POST /api/auth/login`
   - Click "Try it out"
   - Fill in the request body:
     ```json
     {
       "email": "test@example.com",
       "password": "TestPass123!"
     }
     ```
   - Click "Execute"

4. **Test Refresh Token:**
   - Find `POST /api/auth/refresh`
   - Click "Try it out"
   - Fill in the refreshToken from step 2
   - Click "Execute"

5. **Test Logout (Protected):**
   - Find `POST /api/auth/logout`
   - Click "Authorize" button at the top
   - Enter: `Bearer YOUR_ACCESS_TOKEN` (without "Bearer " prefix, just the token)
   - Click "Authorize" then "Close"
   - Click "Try it out"
   - Click "Execute"

---

## Complete Test Script (PowerShell)

Save this as `test-auth.ps1`:

```powershell
# Test Auth Endpoints
$baseUrl = "http://localhost:3000/api/auth"

Write-Host "=== Testing Auth Endpoints ===" -ForegroundColor Green

# 1. Register
Write-Host "`n1. Registering new user..." -ForegroundColor Yellow
$registerBody = @{
    email = "test@example.com"
    name = "Test User"
    password = "TestPass123!"
    tenantId = "test-tenant-1"
} | ConvertTo-Json

try {
    $registerResponse = Invoke-RestMethod -Uri "$baseUrl/register" -Method Post -Body $registerBody -ContentType "application/json"
    Write-Host "✅ Registration successful!" -ForegroundColor Green
    Write-Host "User ID: $($registerResponse.userId)" -ForegroundColor Cyan
    Write-Host "Email: $($registerResponse.email)" -ForegroundColor Cyan
    
    $accessToken = $registerResponse.accessToken
    $refreshToken = $registerResponse.refreshToken
    Write-Host "Access Token: $($accessToken.Substring(0, 50))..." -ForegroundColor Gray
} catch {
    Write-Host "❌ Registration failed: $($_.Exception.Message)" -ForegroundColor Red
    exit
}

# 2. Login
Write-Host "`n2. Logging in..." -ForegroundColor Yellow
$loginBody = @{
    email = "test@example.com"
    password = "TestPass123!"
} | ConvertTo-Json

try {
    $loginResponse = Invoke-RestMethod -Uri "$baseUrl/login" -Method Post -Body $loginBody -ContentType "application/json"
    Write-Host "✅ Login successful!" -ForegroundColor Green
    $accessToken = $loginResponse.accessToken
    $refreshToken = $loginResponse.refreshToken
} catch {
    Write-Host "❌ Login failed: $($_.Exception.Message)" -ForegroundColor Red
}

# 3. Refresh Token
Write-Host "`n3. Refreshing token..." -ForegroundColor Yellow
$refreshBody = @{
    refreshToken = $refreshToken
} | ConvertTo-Json

try {
    $refreshResponse = Invoke-RestMethod -Uri "$baseUrl/refresh" -Method Post -Body $refreshBody -ContentType "application/json"
    Write-Host "✅ Token refresh successful!" -ForegroundColor Green
    $accessToken = $refreshResponse.accessToken
    $refreshToken = $refreshResponse.refreshToken
} catch {
    Write-Host "❌ Token refresh failed: $($_.Exception.Message)" -ForegroundColor Red
}

# 4. Logout
Write-Host "`n4. Logging out..." -ForegroundColor Yellow
$headers = @{
    Authorization = "Bearer $accessToken"
}

try {
    $logoutResponse = Invoke-RestMethod -Uri "$baseUrl/logout" -Method Post -Headers $headers
    Write-Host "✅ Logout successful!" -ForegroundColor Green
    Write-Host "Message: $($logoutResponse.message)" -ForegroundColor Cyan
} catch {
    Write-Host "❌ Logout failed: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=== Test Complete ===" -ForegroundColor Green
```

**Run the script:**
```powershell
.\test-auth.ps1
```

---

## Expected Responses

### Register/Login Response
```json
{
  "accessToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "expiresIn": "1h",
  "userId": "507f1f77bcf86cd799439011",
  "email": "test@example.com",
  "name": "Test User"
}
```

### Refresh Token Response
Same as Register/Login

### Logout Response
```json
{
  "message": "Logged out successfully"
}
```

---

## Common Errors

### "User already exists"
- User with that email already registered
- Try a different email or use login instead

### "Invalid credentials"
- Wrong email or password
- Check email is correct (case-insensitive)
- Verify password matches

### "Unauthorized"
- Token expired or invalid
- Use refresh token to get new access token
- Make sure "Bearer " prefix is included in Authorization header

### "Password must be at least 8 characters"
- Password doesn't meet requirements
- Must have: 8+ chars, uppercase, lowercase, number

---

## Quick Test Commands Summary

**PowerShell one-liners:**

```powershell
# Register
Invoke-RestMethod -Uri "http://localhost:3000/api/auth/register" -Method Post -Body (@{email="test@example.com";name="Test";password="TestPass123!";tenantId="test-1"} | ConvertTo-Json) -ContentType "application/json"

# Login
Invoke-RestMethod -Uri "http://localhost:3000/api/auth/login" -Method Post -Body (@{email="test@example.com";password="TestPass123!"} | ConvertTo-Json) -ContentType "application/json"
```

