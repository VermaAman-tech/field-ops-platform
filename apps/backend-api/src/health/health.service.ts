import { Injectable, Inject } from '@nestjs/common';
import { InjectConnection } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import { Client } from 'cassandra-driver';
import { CASSANDRA_CLIENT } from '../database/cassandra/cassandra.provider';

@Injectable()
export class HealthService {
  constructor(
    @InjectConnection() private mongooseConnection: Connection,
    @Inject(CASSANDRA_CLIENT) private cassandraClient: Client,
  ) {}

  async check() {
    const mongoStatus = await this.checkMongoDB();
    const cassandraStatus = await this.checkCassandra();

    return {
      status: mongoStatus && cassandraStatus ? 'ok' : 'degraded',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || 'development',
      databases: {
        mongodb: mongoStatus ? 'connected' : 'disconnected',
        cassandra: cassandraStatus ? 'connected' : 'disconnected',
      },
    };
  }

  async ready() {
    const mongoStatus = await this.checkMongoDB();
    const cassandraStatus = await this.checkCassandra();

    return {
      status: mongoStatus && cassandraStatus ? 'ready' : 'not_ready',
      timestamp: new Date().toISOString(),
      databases: {
        mongodb: mongoStatus ? 'ready' : 'not_ready',
        cassandra: cassandraStatus ? 'ready' : 'not_ready',
      },
    };
  }

  live() {
    return {
      status: 'alive',
      timestamp: new Date().toISOString(),
    };
  }

  private async checkMongoDB(): Promise<boolean> {
    try {
      return this.mongooseConnection.readyState === 1;
    } catch {
      return false;
    }
  }

  private async checkCassandra(): Promise<boolean> {
    try {
      const result = await this.cassandraClient.execute('SELECT now() FROM system.local');
      return result.rows.length > 0;
    } catch {
      return false;
    }
  }
}

