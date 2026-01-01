# Field Ops Platform - Backend API

NestJS backend API with Fastify adapter for the Field Ops Platform.

## Features

- ⚡ Fastify adapter for high performance
- 🔒 JWT authentication (to be implemented)
- 📝 Swagger/OpenAPI documentation
- 🏥 Health check endpoints
- 📊 Structured logging with Pino
- ✅ Global validation pipes
- 🛡️ Exception filters
- 🔧 Environment configuration

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 8+
- MongoDB (for Phase 1.3)
- Cassandra (for Phase 1.3)
- Redis (for Phase 2.4)

### Installation

```bash
# From root directory
pnpm install

# Or from this directory
cd apps/backend-api
pnpm install
```

### Environment Setup

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Update `.env` with your configuration values.

### Running the App

```bash
# Development mode (with watch)
pnpm dev

# Production mode
pnpm build
pnpm start:prod

# Debug mode
pnpm start:debug
```

### API Documentation

Once running, visit:
- API: http://localhost:3000/api
- Swagger Docs: http://localhost:3000/api/docs
- Health Check: http://localhost:3000/api/health

## Project Structure

```
src/
├── app.module.ts          # Root module
├── main.ts                # Application entry point
├── app.controller.ts     # Root controller
├── app.service.ts         # Root service
├── common/               # Shared utilities
│   └── filters/          # Exception filters
├── health/               # Health check module
├── database/              # Database module (MongoDB + Cassandra)
├── auth/                 # Authentication module
├── users/                # Users module
└── tasks/                # Tasks module
```

## Scripts

- `pnpm dev` - Start in development mode with watch
- `pnpm build` - Build for production
- `pnpm start` - Start production server
- `pnpm test` - Run unit tests
- `pnpm test:e2e` - Run e2e tests
- `pnpm lint` - Lint code
- `pnpm format` - Format code with Prettier

## Next Steps

- Phase 1.3: Configure MongoDB and Cassandra
- Phase 1.4: Implement Auth module
- Phase 1.5: Implement Users and Tasks modules

