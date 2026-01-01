import { Provider, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Client } from 'cassandra-driver';

export const CASSANDRA_CLIENT = 'CASSANDRA_CLIENT';

export const CassandraProvider: Provider = {
  provide: CASSANDRA_CLIENT,
  useFactory: async (configService: ConfigService): Promise<Client> => {
    const hosts = configService
      .get<string>('CASSANDRA_HOSTS', 'localhost')
      .split(',')
      .map((h) => h.trim());
    const localDataCenter = configService.get<string>('CASSANDRA_DC', 'datacenter1');
    const keyspace = configService.get<string>('CASSANDRA_KEYSPACE', 'fieldops');
    const logger = new Logger('CassandraProvider');

    // Connect without keyspace first
    const client = new Client({
      contactPoints: hosts,
      localDataCenter,
      socketOptions: {
        connectTimeout: 10000,
      },
    });

    try {
      await client.connect();
      logger.log(`Connected to Cassandra at ${hosts.join(', ')}`);

      // Initialize schema (creates keyspace and tables)
      await initializeSchema(client, keyspace, logger);

      // Now set the keyspace for future queries
      await client.execute(`USE ${keyspace}`);
      logger.log(`Using keyspace: ${keyspace}`);

      return client;
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : String(error);
      logger.error(`Failed to connect to Cassandra: ${errorMessage}`);
      throw error;
    }
  },
  inject: [ConfigService],
};

async function initializeSchema(
  client: Client,
  keyspace: string,
  logger: Logger,
): Promise<void> {
  try {
    // Create keyspace if it doesn't exist
    await client.execute(`
      CREATE KEYSPACE IF NOT EXISTS ${keyspace}
      WITH REPLICATION = {
        'class': 'SimpleStrategy',
        'replication_factor': 1
      }
    `);

    await client.execute(`USE ${keyspace}`);

    // Create telemetry table
    await client.execute(`
      CREATE TABLE IF NOT EXISTS telemetry (
        tenant_id text,
        device_id text,
        ts timestamp,
        metric_type text,
        value double,
        tags map<text, text>,
        PRIMARY KEY ((tenant_id, device_id), ts)
      ) WITH CLUSTERING ORDER BY (ts DESC)
    `);

    // Create audit_logs table
    await client.execute(`
      CREATE TABLE IF NOT EXISTS audit_logs (
        tenant_id text,
        entity_type text,
        entity_id text,
        ts timestamp,
        user_id text,
        action text,
        details map<text, text>,
        PRIMARY KEY ((tenant_id, entity_type, entity_id), ts)
      ) WITH CLUSTERING ORDER BY (ts DESC)
    `);

    // Create indexes for common queries
    await client.execute(`
      CREATE INDEX IF NOT EXISTS ON audit_logs (user_id)
    `);

    await client.execute(`
      CREATE INDEX IF NOT EXISTS ON audit_logs (ts)
    `);

    logger.log('Cassandra schema initialized successfully');
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);
    logger.warn(`Schema initialization warning: ${errorMessage}`);
    // Don't throw - schema might already exist
  }
}

