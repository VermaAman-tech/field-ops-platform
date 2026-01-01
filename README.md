# Field Ops Platform

Real-time Collaborative Field Operations Platform for coordinating distributed field teams.

## 🏗️ Architecture

- **Backend**: NestJS (Fastify) + MongoDB + Cassandra
- **Web**: Angular
- **Mobile**: React Native
- **Desktop**: Electron + React
- **Infrastructure**: Kubernetes + Helm + ArgoCD
- **Observability**: Prometheus + Grafana + OpenTelemetry

## 📁 Monorepo Structure

```
field-ops-platform/
├── apps/
│   ├── backend-api/     # NestJS backend
│   ├── web/             # Angular web app
│   ├── mobile/          # React Native app
│   └── desktop/         # Electron app
├── libs/
│   ├── shared-dtos/     # Shared TypeScript types/DTOs
│   ├── auth/            # Auth utilities
│   ├── db/              # Database utilities
│   └── ui/              # Shared UI components
├── deploy/
│   ├── helm-charts/     # Helm charts
│   └── k8s-manifests/   # Raw k8s manifests
└── infra/
    ├── argocd/          # ArgoCD app definitions
    ├── prometheus/      # Prometheus configs
    └── grafana/         # Grafana dashboards
```

## 🚀 Quick Start

### Prerequisites

- Node.js 20+
- pnpm 8+
- Docker & Docker Compose

### Installation

```bash
# Install dependencies
pnpm install

# Start local services (MongoDB, Cassandra, Redis)
docker-compose up -d

# Start backend
cd apps/backend-api && pnpm dev

# Start web app
cd apps/web && pnpm start
```

See [QUICK_START.md](./QUICK_START.md) for detailed setup instructions.

## 📚 Documentation

- [PROJECT_PLAN.md](./PROJECT_PLAN.md) - Complete project plan and roadmap
- [ARCHITECTURE.md](./ARCHITECTURE.md) - System architecture and design
- [TODO.md](./TODO.md) - Detailed task breakdown
- [QUICK_START.md](./QUICK_START.md) - Developer onboarding guide

## 🛠️ Development

```bash
# Install dependencies
pnpm install

# Run all apps in development mode
pnpm dev

# Build all apps
pnpm build

# Run tests
pnpm test

# Lint code
pnpm lint

# Format code
pnpm format
```

## 📦 Workspace Commands

- `pnpm build` - Build all apps
- `pnpm dev` - Run all apps in dev mode
- `pnpm test` - Run tests in all packages
- `pnpm lint` - Lint all packages
- `pnpm format` - Format all code with Prettier

## 🏷️ Versioning

This project uses semantic versioning. See [CHANGELOG.md](./CHANGELOG.md) for details.

## 📄 License

[Add your license here]

## 🤝 Contributing

[Add contributing guidelines here]

