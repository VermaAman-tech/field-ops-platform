# Field Ops Platform - Web App

Angular web application for the Field Ops Platform.

## Features

- ✅ User authentication (login/register)
- ✅ Task management (list, create, view, update, delete)
- ✅ Task filtering and search
- ✅ Protected routes with auth guards
- ✅ JWT token management with auto-refresh
- ✅ Material Design UI

## Getting Started

### Prerequisites

- Node.js 20+
- pnpm 8+

### Installation

```bash
# From root directory
pnpm install

# Or from this directory
cd apps/web
pnpm install
```

### Development

```bash
# Start development server
pnpm start

# Or from root
pnpm --filter @fieldops/web start
```

The app will be available at: http://localhost:4200

### Build

```bash
pnpm build
```

### Environment Configuration

Update `src/environments/environment.ts`:

```typescript
export const environment = {
  production: false,
  apiUrl: 'http://localhost:3000/api',
};
```

## Project Structure

```
src/
├── app/
│   ├── core/
│   │   ├── guards/          # Auth guards
│   │   ├── interceptors/    # HTTP interceptors
│   │   ├── models/          # TypeScript models
│   │   └── services/        # Core services (auth, tasks)
│   ├── features/
│   │   ├── auth/            # Login/Register components
│   │   ├── tasks/           # Task management components
│   │   └── profile/         # User profile component
│   └── layout/              # Header/Footer components
├── environments/             # Environment configs
└── styles.scss              # Global styles
```

## API Integration

The app connects to the backend API at the URL specified in `environment.apiUrl`.

Make sure the backend is running on port 3000 before starting the web app.

