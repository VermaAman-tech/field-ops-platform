import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { CassandraModule } from './cassandra/cassandra.module';

@Module({
  imports: [
    // MongoDB connection
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI', 'mongodb://localhost:27017/fieldops'),
        retryWrites: true,
        w: 'majority',
      }),
      inject: [ConfigService],
    }),
    // Cassandra connection
    CassandraModule,
  ],
  exports: [MongooseModule, CassandraModule],
})
export class DatabaseModule {}
