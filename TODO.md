# Field Ops Platform - Task Breakdown

## Phase 1: Foundation & MVP

### 1.1 Monorepo Setup
- [ ] Initialize pnpm workspace or Nx monorepo
- [ ] Create root package.json with workspace config
- [ ] Set up TypeScript configs (root + per app)
- [ ] Configure ESLint + Prettier (shared config)
- [ ] Create directory structure (apps/, libs/, deploy/, infra/)
- [ ] Set up Git repository and .gitignore

### 1.2 Backend Foundation
- [ ] Initialize NestJS app with Fastify adapter
- [ ] Install core dependencies (@nestjs/common, @nestjs/core, @nestjs/platform-fastify)
- [ ] Set up environment configuration (@nestjs/config)
- [ ] Create base module structure (Auth, Users, Tasks, Database)
- [ ] Configure global pipes (ValidationPipe)
- [ ] Configure global filters (ExceptionFilter)
- [ ] Set up logging (Winston or Pino)
- [ ] Create health check endpoint

### 1.3 Database Setup
- [ ] Install Mongoose (@nestjs/mongoose)
- [ ] Create MongoDB connection module
- [ ] Install cassandra-driver
- [ ] Create Cassandra provider and module
- [ ] Set up database connection configs
- [ ] Create User schema (Mongoose)
- [ ] Create Task schema (Mongoose)
- [ ] Create Tenant schema (Mongoose)
- [ ] Create telemetry table in Cassandra
- [ ] Create audit_logs table in Cassandra

### 1.4 Auth Module
- [ ] Install Passport + JWT (@nestjs/passport, @nestjs/jwt)
- [ ] Create JWT strategy
- [ ] Create local strategy (email/password)
- [ ] Implement registration endpoint
- [ ] Implement login endpoint
- [ ] Implement refresh token endpoint
- [ ] Create JWT guard
- [ ] Create password hashing service (bcrypt)
- [ ] Add password validation rules

### 1.5 Users Module
- [ ] Create UsersService (CRUD operations)
- [ ] Create UsersController (REST endpoints)
- [ ] Implement user profile endpoints
- [ ] Add user DTOs (CreateUserDto, UpdateUserDto)
- [ ] Add user validation pipes

### 1.6 Tasks Module
- [ ] Create TasksService (CRUD operations)
- [ ] Create TasksController (REST endpoints)
- [ ] Implement task assignment logic
- [ ] Add task DTOs (CreateTaskDto, UpdateTaskDto)
- [ ] Add task status transitions
- [ ] Implement task filtering/search

### 1.7 Shared Libraries
- [ ] Create shared-dtos library
- [ ] Define common types/interfaces
- [ ] Create shared utilities library
- [ ] Set up DTO validation decorators

### 1.8 Angular Web App
- [ ] Initialize Angular app
- [ ] Set up routing
- [ ] Install Angular Material (or Tailwind)
- [ ] Create auth service
- [ ] Create login component
- [ ] Create register component
- [ ] Create task list component
- [ ] Create task detail component
- [ ] Create HTTP interceptor for auth tokens
- [ ] Set up environment configs

### 1.9 Docker & Containerization
- [x] Create Dockerfile for backend (multi-stage)
- [ ] Create docker-compose.yml for local dev (Mongo, Cassandra, Redis)
- [ ] Create .dockerignore
- [ ] Test local Docker build
- [ ] Set up container registry access (GitHub Container Registry)

### 1.10 CI Pipeline (GitHub Actions)
- [x] Create .github/workflows/ci.yml
- [x] Set up pnpm install step
- [x] Add lint step
- [x] Add type check step
- [x] Add unit test step
- [x] Add build step
- [x] Add Docker build step
- [x] Add image push to registry
- [x] Configure secrets in GitHub

## Phase 2: Real-time & Offline

### 2.1 WebSocket Gateway
- [x] Install @nestjs/websockets, socket.io
- [x] Create WebSocket gateway module
- [x] Implement connection handling
- [x] Implement task update broadcasts
- [x] Implement presence tracking
- [x] Add WebSocket authentication
- [x] Add room/tenant isolation
- [x] Add task assignment with user dropdown
- [x] Add live chat functionality

### 2.2 React Native App
- [ ] Initialize React Native app (Expo or bare)
- [ ] Set up navigation (React Navigation)
- [ ] Install async storage
- [ ] Create auth screens
- [ ] Create task list screen
- [ ] Create task detail screen
- [ ] Set up API client
- [ ] Implement offline storage (SQLite/WatermelonDB)
- [ ] Implement sync strategy
- [ ] Add conflict resolution

### 2.3 File Upload Service
- [ ] Install AWS SDK or GCS SDK
- [ ] Create FilesModule
- [ ] Implement file upload endpoint
- [ ] Implement file download endpoint
- [ ] Add file validation (type, size)
- [ ] Add image processing (sharp)
- [ ] Create file metadata storage (MongoDB)

### 2.4 Background Jobs
- [ ] Install @nestjs/bullmq
- [ ] Set up Redis connection
- [ ] Create QueueModule
- [ ] Implement image processing job
- [ ] Implement email notification job
- [ ] Implement push notification job
- [ ] Add job retry logic
- [ ] Add job monitoring

### 2.5 Metrics & Observability
- [ ] Install prom-client
- [ ] Create MetricsModule
- [ ] Add HTTP request metrics
- [ ] Add custom business metrics
- [ ] Create /metrics endpoint
- [ ] Set up basic Grafana dashboard
- [ ] Configure Prometheus scraping

## Phase 3: Scale & Reliability

### 3.1 Telemetry Pipeline
- [ ] Create TelemetryModule
- [ ] Implement telemetry ingestion endpoint
- [ ] Add batch write to Cassandra
- [ ] Implement query endpoints (time-range queries)
- [ ] Add telemetry aggregation
- [ ] Optimize partition keys

### 3.2 Multi-tenancy
- [ ] Create TenantsModule
- [ ] Implement tenant resolution (header/subdomain)
- [ ] Create tenant guard
- [ ] Add tenant isolation to all queries
- [ ] Implement tenant settings
- [ ] Add tenant creation endpoint

### 3.3 RBAC
- [ ] Create RolesModule
- [ ] Define role hierarchy
- [ ] Create role guard
- [ ] Create permission decorator
- [ ] Add role assignment endpoints
- [ ] Implement permission checks in services

### 3.4 Security Hardening
- [ ] Install @nestjs/throttler
- [ ] Add rate limiting
- [ ] Install helmet
- [ ] Configure security headers
- [ ] Add CSRF protection
- [ ] Implement input sanitization
- [ ] Add secrets management setup

### 3.5 Testing
- [ ] Write unit tests for services
- [ ] Write unit tests for controllers
- [ ] Write integration tests for API
- [ ] Set up testcontainers for DBs
- [ ] Write E2E tests for Angular (Cypress)
- [ ] Add test coverage reporting

## Phase 4: Observability & CD

### 4.1 Prometheus & Grafana
- [ ] Create Prometheus config
- [ ] Create Grafana dashboards (JSON)
- [ ] Set up Alertmanager
- [ ] Configure alert rules
- [ ] Add Slack/email notification channels
- [ ] Create custom dashboards for business metrics

### 4.2 Distributed Tracing
- [ ] Install OpenTelemetry packages
- [ ] Create TracingModule
- [ ] Add trace context propagation
- [ ] Configure trace exporter (Jaeger/Honeycomb)
- [ ] Add trace spans to key operations

### 4.3 Logging
- [ ] Set up structured logging (JSON)
- [ ] Add correlation IDs
- [ ] Configure log levels
- [ ] Set up log aggregation (Loki/ELK)
- [ ] Add log rotation

### 4.4 Helm Charts
- [ ] Create Helm chart for backend
- [ ] Add values.yaml with configs
- [ ] Create templates (deployment, service, ingress)
- [ ] Add ConfigMap and Secret templates
- [ ] Add HPA (HorizontalPodAutoscaler)
- [ ] Add PodDisruptionBudget
- [ ] Test Helm install locally

### 4.5 ArgoCD Setup
- [ ] Create ArgoCD application manifest
- [ ] Configure sync policy
- [ ] Set up health checks
- [ ] Configure sync options
- [ ] Test ArgoCD sync
- [ ] Set up Argo Rollouts (canary)

### 4.6 CD Pipeline
- [ ] Update GitHub Actions for CD
- [ ] Add Helm chart packaging
- [ ] Add image tag updates
- [ ] Configure ArgoCD webhook
- [ ] Add deployment notifications

## Phase 5: Mobile & Desktop

### 5.1 React Native Features
- [ ] Add location tracking
- [ ] Add camera integration
- [ ] Add push notifications
- [ ] Implement offline-first sync
- [ ] Add conflict resolution UI
- [ ] Implement background sync

### 5.2 Electron Desktop App
- [ ] Initialize Electron app
- [ ] Set up React in Electron
- [ ] Create dispatcher dashboard
- [ ] Add map view (Leaflet/Mapbox)
- [ ] Add live feeds
- [ ] Implement auto-update
- [ ] Create installers (Windows, macOS, Linux)

### 5.3 Mobile Release
- [ ] Set up Fastlane
- [ ] Configure iOS build
- [ ] Configure Android build
- [ ] Set up App Store Connect
- [ ] Set up Google Play Console
- [ ] Add CI integration for releases

### 5.4 E2E Testing
- [ ] Set up Detox for React Native
- [ ] Write mobile E2E tests
- [ ] Set up Playwright for Electron
- [ ] Write desktop E2E tests
- [ ] Add E2E to CI pipeline

---

## Quick Start Commands

```bash
# Install dependencies
pnpm install

# Start backend
cd apps/backend-api && pnpm dev

# Start web
cd apps/web && pnpm start

# Run tests
pnpm test

# Build all
pnpm build

# Docker compose (local dev)
docker-compose up -d
```

