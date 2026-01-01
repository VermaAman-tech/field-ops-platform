# Architecture Documentation

## System Architecture

### High-Level Overview

```
┌─────────────────────────────────────────────────────────────────┐
│                         Client Layer                             │
├──────────────────┬──────────────────┬──────────────────────────┤
│  Angular Web     │  React Native    │  Electron Desktop        │
│  (Managers)      │  (Field Agents)  │  (Dispatchers)           │
│  - Dashboard     │  - Task List     │  - Map View              │
│  - Reports       │  - Offline Sync  │  - Live Feeds            │
│  - Analytics     │  - Location      │  - Team Management       │
└──────────────────┴──────────────────┴──────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    API Gateway / Load Balancer                   │
│                    (Kubernetes Ingress)                          │
└─────────────────────────────────────────────────────────────────┘
                            │
                            ▼
┌─────────────────────────────────────────────────────────────────┐
│                    NestJS Backend Services                       │
├─────────────────────────────────────────────────────────────────┤
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │  Auth        │  │  Tasks       │  │  Telemetry   │         │
│  │  - JWT       │  │  - CRUD      │  │  - Ingest    │         │
│  │  - OAuth     │  │  - Assign    │  │  - Query     │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐         │
│  │  Files       │  │  WebSocket   │  │  Notifications│        │
│  │  - Upload    │  │  - Real-time │  │  - Push      │         │
│  │  - Process   │  │  - Presence  │  │  - Email     │         │
│  └──────────────┘  └──────────────┘  └──────────────┘         │
└─────────────────────────────────────────────────────────────────┘
         │                    │                    │
         ▼                    ▼                    ▼
┌──────────────┐    ┌──────────────┐    ┌──────────────┐
│   MongoDB    │    │  Cassandra   │    │    Redis     │
│              │    │              │    │              │
│  - Users     │    │  - Telemetry │    │  - Cache     │
│  - Tasks     │    │  - Audit Logs│    │  - Sessions  │
│  - Tenants   │    │  - Events    │    │  - Queues    │
│  - Files     │    │              │    │              │
└──────────────┘    └──────────────┘    └──────────────┘
```

## Data Flow

### Task Creation Flow

```
1. User creates task (Angular/RN/Desktop)
   ↓
2. POST /api/tasks → NestJS Controller
   ↓
3. TasksService validates & creates in MongoDB
   ↓
4. WebSocket Gateway broadcasts to connected clients
   ↓
5. Background job queues notification
   ↓
6. Audit log written to Cassandra
```

### Telemetry Ingestion Flow

```
1. Device/App sends telemetry batch
   ↓
2. POST /api/telemetry → TelemetryController
   ↓
3. TelemetryService batches writes
   ↓
4. Async write to Cassandra (partitioned by tenant+device)
   ↓
5. Metrics updated in Prometheus
```

### Offline Sync Flow (Mobile)

```
1. User makes changes offline
   ↓
2. Changes stored in local SQLite
   ↓
3. App comes online
   ↓
4. Sync service compares local vs server
   ↓
5. Resolves conflicts (last-write-wins or manual)
   ↓
6. Pushes changes to API
   ↓
7. Pulls latest from server
```

## Module Dependencies

```
AppModule
├── ConfigModule
├── DatabaseModule
│   ├── MongooseModule (MongoDB)
│   └── CassandraModule
├── CacheModule (Redis)
├── QueueModule (BullMQ)
├── AuthModule
│   ├── UsersModule
│   └── JwtModule
├── TasksModule
│   └── WebSocketModule
├── TelemetryModule
├── FilesModule
│   └── QueueModule (for processing)
├── NotificationsModule
│   └── QueueModule
└── TenantsModule
```

## Security Layers

```
┌─────────────────────────────────────┐
│  Ingress (TLS Termination)          │
│  - Rate Limiting                    │
│  - IP Whitelisting (optional)       │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│  NestJS Middleware                  │
│  - Helmet (Security Headers)        │
│  - CORS                             │
│  - Request Logging                  │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│  Guards                             │
│  - JWT Guard                        │
│  - Tenant Guard                     │
│  - Role Guard                       │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│  Pipes                              │
│  - ValidationPipe                   │
│  - Sanitization                     │
└─────────────────────────────────────┘
            ↓
┌─────────────────────────────────────┐
│  Controllers / Services             │
│  - Business Logic                   │
│  - Data Access                      │
└─────────────────────────────────────┘
```

## Deployment Architecture (Kubernetes)

```
┌─────────────────────────────────────────────────────────────┐
│                    Kubernetes Cluster                        │
├─────────────────────────────────────────────────────────────┤
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Namespace: production                              │   │
│  │  ┌──────────────┐  ┌──────────────┐               │   │
│  │  │ Backend API  │  │  Web App     │               │   │
│  │  │ Deployment   │  │  Deployment  │               │   │
│  │  │ (3 replicas) │  │  (2 replicas)│               │   │
│  │  └──────────────┘  └──────────────┘               │   │
│  │  ┌──────────────┐  ┌──────────────┐               │   │
│  │  │ Service      │  │  Service     │               │   │
│  │  │ (ClusterIP)  │  │  (ClusterIP) │               │   │
│  │  └──────────────┘  └──────────────┘               │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Ingress Controller (NGINX)                         │   │
│  │  - TLS Certificates                                 │   │
│  │  - Routing Rules                                    │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  StatefulSets                                       │   │
│  │  - MongoDB (3 replicas)                             │   │
│  │  - Cassandra (3 nodes)                              │   │
│  │  - Redis (1 master + 2 replicas)                    │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Observability Stack                                 │   │
│  │  - Prometheus Operator                               │   │
│  │  - Grafana                                           │   │
│  │  - Alertmanager                                      │   │
│  │  - Loki (Logs)                                       │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                               │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  ArgoCD                                              │   │
│  │  - GitOps Controller                                 │   │
│  │  - Application Sync                                  │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

## Technology Choices & Rationale

### Backend
- **NestJS**: Enterprise-grade Node.js framework with dependency injection, modular architecture
- **Fastify**: High-performance HTTP server (faster than Express)
- **MongoDB**: Flexible document store for user data, tasks, forms
- **Cassandra**: Time-series data, high write throughput, linear scalability

### Frontend
- **Angular**: Full-featured framework for complex web apps, strong typing
- **React Native**: Cross-platform mobile, large ecosystem
- **Electron**: Desktop app with web technologies, native OS integration

### Infrastructure
- **Kubernetes**: Container orchestration, auto-scaling, self-healing
- **Helm**: Package management for Kubernetes
- **ArgoCD**: GitOps continuous delivery, declarative deployments
- **Prometheus**: Metrics collection and alerting
- **Grafana**: Visualization and dashboards

### DevOps
- **GitHub Actions**: CI/CD, integrated with GitHub
- **Docker**: Containerization, consistent environments
- **Redis**: Caching and queue backend

## Scalability Considerations

### Horizontal Scaling
- Backend API: Stateless, can scale horizontally
- MongoDB: Replica sets for read scaling
- Cassandra: Add nodes for linear scale
- Redis: Cluster mode for high availability

### Vertical Scaling
- Database connections: Connection pooling
- Memory: Tune JVM/node heap sizes
- CPU: Optimize hot paths

### Caching Strategy
- API responses: Redis cache with TTL
- Database queries: Query result caching
- Static assets: CDN caching

### Queue Strategy
- Background jobs: BullMQ with Redis
- High throughput: Kafka for event streaming
- Priority queues: Separate queues by priority

## Monitoring Points

1. **Application Metrics**
   - Request rate, latency, error rate
   - Business metrics (tasks created, completed)
   - Queue lengths and processing times

2. **Infrastructure Metrics**
   - CPU, memory, disk usage
   - Network I/O
   - Pod restarts, crashes

3. **Database Metrics**
   - Connection pool usage
   - Query latency
   - Replication lag

4. **Client Metrics**
   - Mobile app crashes
   - Offline sync conflicts
   - API call failures

