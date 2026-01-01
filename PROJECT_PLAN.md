# Real-time Collaborative Field Ops Platform - Build Plan

## Project Overview

A full-stack platform for coordinating distributed field teams with real-time location tracking, task management, offline sync, telemetry, and multi-tenant support.

**Tech Stack:**
- **Backend**: NestJS (Fastify) + MongoDB + Cassandra
- **Web**: Angular
- **Mobile**: React Native
- **Desktop**: Electron + React
- **Infrastructure**: Kubernetes + Helm + ArgoCD
- **Observability**: Prometheus + Grafana + OpenTelemetry
- **CI/CD**: GitHub Actions + Container Registry + ArgoCD

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Applications                       │
├──────────────┬──────────────┬──────────────┬──────────────┤
│ Angular Web  │ React Native │ Electron     │  API Clients │
│   (Managers) │  (Field)     │ (Dispatcher) │              │
└──────────────┴──────────────┴──────────────┴──────────────┘
                        │
                        ▼
┌─────────────────────────────────────────────────────────────┐
│                    NestJS Backend API                        │
│  ┌──────────┬──────────┬──────────┬──────────┬──────────┐  │
│  │   Auth   │  Tasks   │Telemetry │  Files   │  WebSocket│  │
│  └──────────┴──────────┴──────────┴──────────┴──────────┘  │
└─────────────────────────────────────────────────────────────┘
         │                    │                    │
         ▼                    ▼                    ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   MongoDB    │    │  Cassandra   │    │    Redis     │
│ (Documents)  │    │ (Time-series)│    │ (Cache/Queue)│
└──────────────┘    └──────────────┘    └──────────────┘
```

---

## Build Phases

### Phase 1: Foundation & MVP (Weeks 1-3)
**Goal**: Working monorepo with basic auth, tasks, and one client app

**Deliverables:**
- Monorepo setup (Nx or pnpm workspaces)
- NestJS backend with auth, users, tasks modules
- MongoDB integration (Mongoose)
- Cassandra provider setup
- Angular web app with auth + task list
- Basic CI pipeline (lint, test, build)
- Docker containerization

**Success Criteria:**
- Can register/login users
- Can create/view tasks
- Can deploy backend to container registry
- CI runs on every push

---

### Phase 2: Real-time & Offline (Weeks 4-5)
**Goal**: Real-time updates and mobile offline support

**Deliverables:**
- WebSocket gateway for real-time updates
- React Native app scaffold
- Offline sync strategy (SQLite/WatermelonDB)
- File upload service (S3/GCS)
- Background job queue (BullMQ)
- Basic Prometheus metrics

**Success Criteria:**
- Real-time task updates work
- Mobile app works offline
- Files can be uploaded
- Background jobs process successfully

---

### Phase 3: Scale & Reliability (Weeks 6-7)
**Goal**: Production-ready with multi-tenancy and security

**Deliverables:**
- Telemetry pipeline to Cassandra
- Multi-tenant support (tenant isolation)
- RBAC implementation
- Rate limiting
- Security hardening (Helmet, CSP, CSRF)
- Comprehensive test suite (unit + integration)
- E2E tests for web

**Success Criteria:**
- Telemetry writes to Cassandra efficiently
- Tenants are isolated
- Role-based access works
- All critical paths have tests

---

### Phase 4: Observability & CD (Weeks 8-9)
**Goal**: Full observability and automated deployments

**Deliverables:**
- Prometheus Operator + Grafana deployment
- Custom dashboards and alerts
- OpenTelemetry distributed tracing
- Structured logging (Loki/ELK)
- Helm charts for all services
- ArgoCD application manifests
- GitHub Actions CD workflow

**Success Criteria:**
- Metrics visible in Grafana
- Alerts fire correctly
- ArgoCD syncs deployments automatically
- Canary/blue-green deployment works

---

### Phase 5: Mobile & Desktop (Weeks 10-11)
**Goal**: Complete client applications

**Deliverables:**
- React Native app with full feature set
- Electron desktop app
- Fastlane for mobile releases
- Electron auto-update
- Mobile E2E tests (Detox)

**Success Criteria:**
- All clients have feature parity
- Mobile apps can be published
- Desktop app auto-updates

---

## Repository Structure

```
field-ops-platform/
├── apps/
│   ├── backend-api/          # NestJS backend
│   ├── web/                  # Angular web app
│   ├── mobile/               # React Native app
│   └── desktop/              # Electron app
├── libs/
│   ├── shared-dtos/          # Shared TypeScript types/DTOs
│   ├── auth/                 # Auth utilities
│   ├── db/                   # Database utilities
│   └── ui/                   # Shared UI components
├── deploy/
│   ├── helm-charts/          # Helm charts
│   └── k8s-manifests/        # Raw k8s manifests
├── infra/
│   ├── argocd/               # ArgoCD app definitions
│   ├── prometheus/           # Prometheus configs
│   └── grafana/              # Grafana dashboards
├── .github/
│   └── workflows/            # GitHub Actions
├── docs/                     # Documentation
├── package.json              # Root package.json (monorepo)
├── pnpm-workspace.yaml       # pnpm workspace config
└── nx.json                   # Nx config (if using Nx)
```

---

## Data Models

### MongoDB Collections

**Users**
```typescript
{
  _id: ObjectId,
  email: string,
  passwordHash: string,
  tenantId: string,
  roles: string[],
  profile: { name, avatar, ... },
  createdAt: Date,
  updatedAt: Date
}
```

**Tasks**
```typescript
{
  _id: ObjectId,
  tenantId: string,
  title: string,
  description: string,
  status: 'todo' | 'in_progress' | 'done' | 'cancelled',
  assigneeId: ObjectId,
  createdBy: ObjectId,
  priority: 'low' | 'medium' | 'high',
  dueDate?: Date,
  location?: { lat, lng, address },
  attachments: Array<{ url, storageKey, uploadedAt }>,
  checklist: Array<{ id, text, completed }>,
  metadata: Record<string, any>,
  createdAt: Date,
  updatedAt: Date
}
```

**Tenants**
```typescript
{
  _id: ObjectId,
  name: string,
  subdomain: string,
  settings: Record<string, any>,
  createdAt: Date
}
```

### Cassandra Tables

**Telemetry**
```cql
CREATE TABLE telemetry (
  tenant_id text,
  device_id text,
  ts timestamp,
  metric_type text,
  value double,
  tags map<text,text>,
  PRIMARY KEY ((tenant_id, device_id), ts)
) WITH CLUSTERING ORDER BY (ts DESC);
```

**Audit Logs**
```cql
CREATE TABLE audit_logs (
  tenant_id text,
  entity_type text,
  entity_id text,
  ts timestamp,
  user_id text,
  action text,
  details map<text,text>,
  PRIMARY KEY ((tenant_id, entity_type, entity_id), ts)
) WITH CLUSTERING ORDER BY (ts DESC);
```

---

## Key NestJS Modules

### Core Modules
- `AuthModule` - JWT, Passport strategies, refresh tokens
- `UsersModule` - User CRUD, profiles
- `TasksModule` - Task management, assignments
- `TelemetryModule` - Time-series data ingestion
- `FilesModule` - File uploads, S3 integration
- `NotificationsModule` - Push, email, in-app
- `TenantsModule` - Multi-tenant management
- `WebSocketModule` - Real-time gateway

### Infrastructure Modules
- `DatabaseModule` - Mongo + Cassandra providers
- `CacheModule` - Redis caching
- `QueueModule` - BullMQ integration
- `MetricsModule` - Prometheus exporters
- `TracingModule` - OpenTelemetry

---

## Security Checklist

- [ ] JWT with refresh token rotation
- [ ] Password hashing (bcrypt, argon2)
- [ ] Rate limiting (per IP, per user)
- [ ] Helmet.js security headers
- [ ] CORS configuration
- [ ] CSRF protection (for browser endpoints)
- [ ] Input validation (class-validator)
- [ ] SQL/NoSQL injection prevention
- [ ] Secrets management (Vault/K8s secrets)
- [ ] HTTPS/TLS enforcement
- [ ] RBAC implementation
- [ ] Tenant isolation enforcement

---

## Testing Strategy

### Unit Tests
- Service layer logic
- Utility functions
- Guards, interceptors, pipes

### Integration Tests
- API endpoints (supertest)
- Database operations (testcontainers)
- Queue processing

### E2E Tests
- Angular: Cypress
- React Native: Detox
- Desktop: Playwright

### Load Tests
- k6 scripts for API endpoints
- Telemetry ingestion throughput
- WebSocket connection limits

---

## CI/CD Pipeline

### GitHub Actions Workflow

1. **On Push/PR:**
   - Lint code (ESLint, Prettier)
   - Type check (TypeScript)
   - Unit tests
   - Build all apps
   - Security scanning (Trivy, Snyk)

2. **On Merge to Main:**
   - All above steps
   - Build Docker images
   - Push to container registry
   - Run integration tests
   - Update Helm chart versions
   - Trigger ArgoCD sync (or update image tags)

3. **On Tag Release:**
   - Build production images
   - Create GitHub release
   - Publish mobile apps (Fastlane)
   - Build desktop installers

### ArgoCD Sync

- Watches `deploy/` directory in repo
- Auto-syncs on manifest changes
- Supports canary/blue-green via Argo Rollouts
- Health checks and auto-rollback

---

## Monitoring & Alerts

### Key Metrics
- HTTP request rate, latency (p50/p95/p99)
- Error rate (4xx, 5xx)
- Database query latency
- Queue length and processing time
- WebSocket connection count
- Mobile sync conflicts
- Background job success rate

### Alerts
- High error rate (>5%)
- High latency (p95 > 1s)
- Database connection pool exhaustion
- Queue backlog > threshold
- Pod restarts > threshold
- Disk space < 20%

---

## Development Workflow

1. **Local Development:**
   ```bash
   # Start dependencies (Mongo, Cassandra, Redis)
   docker-compose up -d
   
   # Start backend
   cd apps/backend-api && pnpm dev
   
   # Start web
   cd apps/web && pnpm start
   
   # Start mobile (separate terminal)
   cd apps/mobile && pnpm start
   ```

2. **Feature Development:**
   - Create feature branch
   - Implement feature + tests
   - Push and create PR
   - CI runs automatically
   - Review and merge

3. **Deployment:**
   - Merge to main triggers build
   - Image pushed to registry
   - ArgoCD syncs to cluster
   - Monitor metrics/alerts

---

## Next Steps

1. Initialize monorepo structure
2. Set up NestJS backend skeleton
3. Configure MongoDB + Cassandra
4. Implement auth module
5. Build Angular web app scaffold
6. Set up CI pipeline
7. Containerize backend

See `TODO.md` for detailed task breakdown.

