import { Module, Global } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';

@Global()
@Module({
  imports: [
    BullModule.forRoot({
      redis: {
        host: 'localhost',
        port: 6379
      }
    })
  ],
  exports: [BullModule]
})
export class BullQueueModule {}
