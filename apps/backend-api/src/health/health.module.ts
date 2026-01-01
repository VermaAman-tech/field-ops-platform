import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { HealthController } from './health.controller';
import { HealthService } from './health.service';
import { CassandraModule } from '../database/cassandra/cassandra.module';

@Module({
  imports: [MongooseModule, CassandraModule],
  controllers: [HealthController],
  providers: [HealthService],
})
export class HealthModule {}

