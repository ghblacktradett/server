import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { MortgageController } from './mortgage.controller';
import { MortgageService } from './mortgage.service';
import { MortgageWorker } from './mortgage.worker';
import { MortgageServiceUseCase } from './interfaces/mortgageService.interface';
import { BullQueueModule } from '../bull/bull.module';
import { RedisModule } from '../redis/redis.module';

@Module({
  imports: [
    RedisModule,
    BullQueueModule,
    BullModule.registerQueue({ name: 'mortgage' })
  ],
  controllers: [MortgageController],
  providers: [
    { provide: MortgageServiceUseCase, useClass: MortgageService },
    MortgageWorker
  ],
  exports: [MortgageServiceUseCase]
})
export class MortgageModule {}
