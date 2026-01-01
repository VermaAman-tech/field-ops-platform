# Phase 1.3 - Database Setup ✅

## Completed Tasks

### ✅ MongoDB Setup
- Installed `@nestjs/mongoose` and `mongoose`
- Created `DatabaseModule` with MongoDB connection
- Configured connection with environment variables
- Set up connection retry and write concern

### ✅ MongoDB Schemas
- **User Schema**: Email, password hash, tenant ID, roles, profile, active status
- **Task Schema**: Title, description, status, priority, assignee, location, attachments, checklist
- **Tenant Schema**: Name, subdomain, settings, active status
- All schemas include proper indexes for performance

### ✅ Cassandra Setup
- Installed `cassandra-driver`
- Created `CassandraModule` with custom provider
- Implemented connection with configurable hosts, datacenter, keyspace
- Created automatic schema initialization

### ✅ Cassandra Tables
- **telemetry**: Time-series data for device metrics
  - Partition key: `(tenant_id, device_id)`
  - Clustering: `ts DESC`
  - Fields: metric_type, value, tags
- **audit_logs**: Audit trail for all entity changes
  - Partition key: `(tenant_id, entity_type, entity_id)`
  - Clustering: `ts DESC`
  - Fields: user_id, action, details
  - Indexes on user_id and ts for common queries

### ✅ Database Services
- `CassandraService`: Wrapper for executing queries and batches
- Updated `HealthService`: Now checks both MongoDB and Cassandra connections

## Project Structure

```
apps/backend-api/src/database/
├── database.module.ts          # Main database module
├── database.providers.ts       # Schema exports
├── schemas/
│   ├── user.schema.ts         # User MongoDB schema
│   ├── task.schema.ts         # Task MongoDB schema
│   └── tenant.schema.ts       # Tenant MongoDB schema
└── cassandra/
    ├── cassandra.module.ts    # Cassandra module
    ├── cassandra.provider.ts  # Connection provider
    └── cassandra.service.ts   # Query service
```

## Environment Variables Required

Add these to your `.env` file:

```env
# MongoDB
MONGODB_URI=mongodb://localhost:27017/fieldops

# Cassandra
CASSANDRA_HOSTS=localhost
CASSANDRA_DC=datacenter1
CASSANDRA_KEYSPACE=fieldops
CASSANDRA_PORT=9042
```

## Usage Examples

### Using MongoDB Schemas

```typescript
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User, UserDocument } from '../database/schemas/user.schema';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
  ) {}

  async create(userData: CreateUserDto): Promise<User> {
    const user = new this.userModel(userData);
    return user.save();
  }
}
```

### Using Cassandra

```typescript
import { Inject } from '@nestjs/common';
import { CassandraService } from '../database/cassandra/cassandra.service';

@Injectable()
export class TelemetryService {
  constructor(private cassandraService: CassandraService) {}

  async insertTelemetry(data: TelemetryData) {
    const query = `
      INSERT INTO telemetry (tenant_id, device_id, ts, metric_type, value, tags)
      VALUES (?, ?, ?, ?, ?, ?)
    `;
    return this.cassandraService.execute(query, [
      data.tenantId,
      data.deviceId,
      new Date(),
      data.metricType,
      data.value,
      data.tags,
    ]);
  }
}
```

## Database Schema Details

### MongoDB Collections

#### Users
- Email (unique, indexed)
- Password hash
- Tenant ID (indexed)
- Roles array
- Profile (name, avatar, phone)
- Active status
- Last login timestamp

#### Tasks
- Tenant ID (indexed)
- Title, description
- Status (todo, in_progress, done, cancelled)
- Priority (low, medium, high, urgent)
- Assignee and creator (ObjectId references)
- Due date
- Location (lat, lng, address)
- Attachments array
- Checklist array
- Metadata object

#### Tenants
- Name (unique)
- Subdomain (unique, indexed)
- Settings object
- Active status

### Cassandra Tables

#### telemetry
- **Partition Key**: `(tenant_id, device_id)` - Efficient queries by device
- **Clustering**: `ts DESC` - Time-ordered data
- **Fields**: metric_type, value, tags (map)
- **Use Case**: High-volume time-series data ingestion

#### audit_logs
- **Partition Key**: `(tenant_id, entity_type, entity_id)` - Efficient queries by entity
- **Clustering**: `ts DESC` - Time-ordered audit trail
- **Fields**: user_id, action, details (map)
- **Indexes**: user_id, ts - For user activity and time-range queries
- **Use Case**: Audit trail for compliance and debugging

## Health Checks

The health endpoints now check database connectivity:

- `GET /api/health` - Overall health with database status
- `GET /api/health/ready` - Readiness probe (checks databases)
- `GET /api/health/live` - Liveness probe (basic check)

## Next Steps

- **Phase 1.4**: Implement Auth module (will use User schema)
- **Phase 1.5**: Implement Users and Tasks modules (will use schemas)

## Notes

- MongoDB connection is established on app startup
- Cassandra connection and schema initialization happens on startup
- Both databases are checked in health endpoints
- Schemas include proper indexes for common query patterns
- Cassandra tables use appropriate partition keys for scalability

