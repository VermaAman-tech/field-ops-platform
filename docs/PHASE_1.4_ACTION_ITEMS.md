# Phase 1.4 - Your Action Items

## ✅ What's Been Done

Phase 1.4 (Auth Module) is complete! The following has been implemented:

- ✅ JWT authentication with Passport
- ✅ Local strategy (email/password)
- ✅ User registration endpoint
- ✅ User login endpoint
- ✅ Token refresh endpoint
- ✅ Password hashing with bcrypt
- ✅ Password strength validation
- ✅ JWT guards for protected routes
- ✅ All DTOs and validation

## 📋 What You Need to Do

### Step 1: Install Dependencies ⚠️ REQUIRED

The following packages have been added to `package.json`:
- `@nestjs/passport`
- `@nestjs/jwt`
- `passport`
- `passport-jwt`
- `passport-local`
- `bcrypt`
- Type definitions for all packages

**Install them:**

```bash
cd apps/backend-api
pnpm install
```

Or from root:
```bash
pnpm install
```

**Expected time**: 1-2 minutes

### Step 2: Verify Environment Variables ✅

Make sure your `.env` file has these JWT settings:

```env
JWT_SECRET=your-super-secret-jwt-key-change-in-production
JWT_EXPIRES_IN=1h
JWT_REFRESH_SECRET=your-super-secret-refresh-key-change-in-production
JWT_REFRESH_EXPIRES_IN=7d
```

**Important**: Generate strong secrets if you haven't already!

### Step 3: Test the Auth Endpoints 🧪

After installing dependencies and restarting the server, test the endpoints:

**1. Register a new user:**
```bash
POST http://localhost:3000/api/auth/register
Content-Type: application/json

{
  "email": "test@example.com",
  "name": "Test User",
  "password": "TestPass123!",
  "tenantId": "test-tenant"
}
```

**2. Login:**
```bash
POST http://localhost:3000/api/auth/login
Content-Type: application/json

{
  "email": "test@example.com",
  "password": "TestPass123!"
}
```

**3. Use the access token in protected routes:**
```bash
GET http://localhost:3000/api/auth/logout
Authorization: Bearer <your-access-token>
```

**4. Refresh token:**
```bash
POST http://localhost:3000/api/auth/refresh
Content-Type: application/json

{
  "refreshToken": "<your-refresh-token>"
}
```

### Step 4: Check Swagger Documentation 📚

Visit http://localhost:3000/api/docs to see all auth endpoints with:
- Request/response schemas
- Try it out functionality
- Authentication button (for protected routes)

## 🎯 Quick Checklist

- [ ] Run `pnpm install` to install new dependencies
- [ ] Verify JWT secrets are set in `.env`
- [ ] Restart backend server
- [ ] Test registration endpoint
- [ ] Test login endpoint
- [ ] Test refresh token endpoint
- [ ] Check Swagger docs

## 🔒 Password Requirements

Passwords must meet these criteria:
- Minimum 8 characters
- At least one uppercase letter (A-Z)
- At least one lowercase letter (a-z)
- At least one number (0-9)

## 📝 API Endpoints

### Register
- **URL**: `POST /api/auth/register`
- **Body**: email, name, password, tenantId
- **Response**: accessToken, refreshToken, user info

### Login
- **URL**: `POST /api/auth/login`
- **Body**: email, password
- **Response**: accessToken, refreshToken, user info

### Refresh Token
- **URL**: `POST /api/auth/refresh`
- **Body**: refreshToken
- **Response**: new accessToken, new refreshToken, user info

### Logout
- **URL**: `POST /api/auth/logout`
- **Headers**: `Authorization: Bearer <token>`
- **Response**: success message

## 🚀 What's Next?

After completing the above steps, we'll proceed to:
- **Phase 1.5**: Implement Users and Tasks CRUD operations
- These modules will use `JwtAuthGuard` to protect routes
- User operations will use the authenticated user from `@CurrentUser()`

## ❓ Troubleshooting

### "Cannot find module '@nestjs/passport'"
**Solution**: Run `pnpm install` to install dependencies

### "Invalid credentials" on login
**Solution**: 
- Check email is correct (case-insensitive)
- Verify password matches
- Ensure user exists (register first)

### "User already exists" on registration
**Solution**: User with that email already exists. Use a different email or login instead.

### Token expiration
**Solution**: Use the refresh token endpoint to get a new access token

