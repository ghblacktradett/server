import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { DatabaseModule } from '../database/database.module';
import { MortgageModule } from './modules/mortgage/mortgage.module';
import { RedisModule } from './modules/redis/redis.module';
import { BullQueueModule } from './modules/bull/bull.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: '.env',
      isGlobal: true
    }),
    ConfigModule.forRoot({ isGlobal: true }),
    DatabaseModule,
    RedisModule,
    BullQueueModule,
    MortgageModule
  ]
})
export class AppModule {}
