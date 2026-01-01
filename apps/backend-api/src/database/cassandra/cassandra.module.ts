import { Module, Global } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { CassandraProvider } from './cassandra.provider';
import { CassandraService } from './cassandra.service';

@Global()
@Module({
  imports: [ConfigModule],
  providers: [CassandraProvider, CassandraService],
  exports: [CassandraProvider, CassandraService],
})
export class CassandraModule {}

