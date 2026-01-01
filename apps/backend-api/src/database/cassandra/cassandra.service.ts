import { Injectable, Inject } from '@nestjs/common';
import { Client } from 'cassandra-driver';
import { CASSANDRA_CLIENT } from './cassandra.provider';

@Injectable()
export class CassandraService {
  constructor(@Inject(CASSANDRA_CLIENT) private readonly client: Client) {}

  getClient(): Client {
    return this.client;
  }

  async execute(query: string, params?: any[]): Promise<any> {
    return this.client.execute(query, params, { prepare: true });
  }

  async batch(queries: Array<{ query: string; params?: any[] }>): Promise<any> {
    const batchQueries = queries.map((q) => ({
      query: q.query,
      params: q.params || [],
    }));
    return this.client.batch(batchQueries, { prepare: true });
  }
}

